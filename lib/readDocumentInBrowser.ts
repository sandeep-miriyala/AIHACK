// Read a document's text inside the browser, so big files never travel to the
// server (Vercel functions refuse request bodies over 4.5 MB, which is why a
// 12 MB PDF used to fail with "Server returned invalid JSON response").
//
//   PDF with a text layer → pdf.js text
//   Scanned PDF (pages are pictures) → each page drawn on a canvas, then OCR
//                                      with tesseract.js and /tessdata (local)
//   Word (.docx) → mammoth (browser build)
//   .txt / .md → as is
// PowerPoint still goes to /api/upload (small files only).

export type ReadProgress = { message: string; percent: number };
export type ReadOptions = {
  /** tesseract languages for scanned pages, e.g. "tel+eng" */
  ocrLang: string;
  /** read at most this many pages of a scanned PDF (OCR is slow: ~5–15 s a page) */
  maxOcrPages: number;
  onProgress: (p: ReadProgress) => void;
  signal?: AbortSignal;
};
export type ReadResult = { text: string; fileType: string; pages?: number; pagesRead?: number; ocr?: boolean };

const ext = (name: string) => name.toLowerCase().split(".").pop() ?? "";
const stopIfAborted = (signal?: AbortSignal) => {
  if (signal?.aborted) throw new DOMException("Stopped", "AbortError");
};

export function canReadInBrowser(file: File): boolean {
  return ["pdf", "docx", "txt", "md"].includes(ext(file.name)) || file.type === "application/pdf";
}

export async function readDocumentInBrowser(file: File, opts: ReadOptions): Promise<ReadResult> {
  const e = ext(file.name);
  if (e === "txt" || e === "md") return { text: await file.text(), fileType: e };
  if (e === "docx") {
    opts.onProgress({ message: "Reading the Word file…", percent: 30 });
    const mammoth = await import("mammoth/mammoth.browser");
    const { value } = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    return { text: value, fileType: "docx" };
  }
  return readPdf(file, opts);
}

async function readPdf(file: File, opts: ReadOptions): Promise<ReadResult> {
  const { onProgress, signal } = opts;
  onProgress({ message: "Opening the PDF…", percent: 2 });
  const pdfjs = await import("pdfjs-dist");
  // webpack bundles the worker from this exact `new Worker(new URL(...))` pattern
  if (!pdfjs.GlobalWorkerOptions.workerPort) {
    pdfjs.GlobalWorkerOptions.workerPort = new Worker(new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url), { type: "module" });
  }
  const pdf = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  const pages = pdf.numPages;

  try {
    // 1. Text layer (fast). Stop early once it is clear there is none.
    let text = "";
    for (let p = 1; p <= pages; p++) {
      stopIfAborted(signal);
      const page = await pdf.getPage(p);
      const content = await page.getTextContent();
      text += content.items.map((i) => ("str" in i ? i.str : "")).join(" ") + "\n\n";
      page.cleanup();
      onProgress({ message: `Reading text: page ${p} of ${pages}`, percent: Math.round((p / pages) * 40) });
      if (p === Math.min(5, pages) && text.replace(/\s/g, "").length < 20 * p) break; // looks scanned
    }
    if (text.replace(/\s/g, "").length >= 20 * Math.min(5, pages)) {
      return { text, fileType: "pdf", pages, pagesRead: pages };
    }

    // 2. Scanned PDF: OCR page by page, on this device
    const toRead = Math.min(pages, opts.maxOcrPages);
    onProgress({ message: "This PDF is scanned pages. Loading the OCR engine…", percent: 3 });
    const Tesseract = (await import("tesseract.js")).default;
    const worker = await Tesseract.createWorker(opts.ocrLang, 1, {
      langPath: "/tessdata",
      workerPath: "/tesseract/worker.min.js", // same file as tesseract.js 6, served by this site
      cacheMethod: "write",
      logger: (m: { status: string; progress: number }) => {
        if (m.status === "loading language traineddata")
          onProgress({ message: "Downloading language data (first time only)…", percent: 3 + Math.round(m.progress * 7) });
      },
    });
    try {
      let ocrText = "";
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) throw new Error("This browser cannot draw PDF pages.");
      for (let p = 1; p <= toRead; p++) {
        stopIfAborted(signal);
        onProgress({ message: `Reading scanned page ${p} of ${toRead} (OCR)…`, percent: 10 + Math.round(((p - 1) / toRead) * 88) });
        const page = await pdf.getPage(p);
        // About 2000 px wide: sharp enough for OCR, small enough for phones
        const base = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: Math.min(3, 2000 / base.width) });
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport }).promise;
        page.cleanup();
        const { data } = await worker.recognize(canvas);
        ocrText += data.text.trim() + "\n\n";
      }
      canvas.width = canvas.height = 0;
      return { text: ocrText, fileType: "pdf", pages, pagesRead: toRead, ocr: true };
    } finally {
      await worker.terminate();
    }
  } finally {
    await pdf.destroy();
  }
}
