"use client";

// ─────────────────────────────────────────────────────────────────────────────
// RajaTantra OCR — PDF in, PDF out. Everything runs in the browser; no file leaves the device.
//
//  pdfToImages(file): each PDF page → PNG image (about 2000 px wide, good for OCR).
//  printPdf(title, pages): opens the browser print dialog → "Save as PDF".
//    Browser printing is used on purpose: it shapes Telugu / Sanskrit conjuncts correctly.
//    PDF libraries (jsPDF, pdf-lib) do not shape Indic scripts and break ఒత్తులు.
// ─────────────────────────────────────────────────────────────────────────────

/** Largest PDF we convert at once (OCR of many pages is slow in a browser). */
export const MAX_PDF_PAGES = 100;

export const isPdf = (f: File) => f.type === "application/pdf" || /\.pdf$/i.test(f.name);

/** Every page of a PDF → PNG File, in order. onProgress(done, total) after each page. */
export async function pdfToImages(file: File, onProgress?: (done: number, total: number) => void): Promise<File[]> {
  const pdfjs = await import("pdfjs-dist");
  if (!pdfjs.GlobalWorkerOptions.workerPort) {
    pdfjs.GlobalWorkerOptions.workerPort = new Worker(new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url), { type: "module" });
  }
  const pdf = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  const total = Math.min(pdf.numPages, MAX_PDF_PAGES);
  const base = file.name.replace(/\.pdf$/i, "");
  const out: File[] = [];
  for (let n = 1; n <= total; n++) {
    const page = await pdf.getPage(n);
    const v1 = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: Math.min(4, 2000 / v1.width) });
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas not available");
    ctx.fillStyle = "#ffffff"; // transparent PDFs → white paper (better OCR)
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport }).promise;
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
    if (blob) out.push(new File([blob], `${base}-page-${String(n).padStart(3, "0")}.png`, { type: "image/png" }));
    page.cleanup();
    canvas.width = canvas.height = 0; // free memory
    onProgress?.(n, total);
  }
  await pdf.destroy();
  return out;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** One OCR page per A4 sheet → browser print dialog → user picks "Save as PDF". */
export function printPdf(title: string, pages: string[]): Promise<void> {
  // Telugu font from this site (public/fonts/telugu) so ఒత్తులు print correctly on every computer
  const teluguFont = `${location.origin}/fonts/telugu/Mandali-Regular.otf`;
  const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>${esc(title)}</title>
<style>
  @font-face { font-family: "AT Telugu"; src: url("${teluguFont}") format("opentype"); unicode-range: U+0C00-0C7F, U+200C-200D, U+25CC; }
  @page { size: A4; margin: 18mm 16mm; }
  body { font-family: "AT Telugu", "Noto Sans Telugu", "Nirmala UI", "Gautami", "Noto Sans Devanagari", "Mangal", serif;
         font-size: 15pt; line-height: 1.9; color: #000; margin: 0; }
  h1 { text-align: center; font-size: 22pt; margin: 0 0 12mm; }
  .page { page-break-after: always; break-after: page; white-space: normal; }
  .page:last-child { page-break-after: auto; break-after: auto; }
  .no { text-align: center; font-size: 10pt; color: #555; margin-top: 8mm; }
  /* Vedic pitch marks (same as HTML export) */
  .hp-wrap, .lp-wrap { position: relative; display: inline-block; padding: 0 1px; }
  .hp-wrap::before { content: "|"; position: absolute; top: -1.1em; left: 50%; transform: translateX(-50%); }
  .lp-wrap::after { content: "‾"; position: absolute; bottom: -0.6em; left: 50%; transform: translateX(-50%); }
</style></head>
<body>
<h1>${esc(title)}</h1>
${pages.map((p, i) => `<section class="page"><div>${p.replace(/\n/g, "<br>")}</div><p class="no">— ${i + 1} —</p></section>`).join("\n")}
</body></html>`;

  return new Promise((resolve) => {
    const frame = document.createElement("iframe");
    frame.setAttribute("aria-hidden", "true");
    Object.assign(frame.style, { position: "fixed", right: "0", bottom: "0", width: "0", height: "0", border: "0" });
    frame.onload = () => {
      const w = frame.contentWindow;
      // wait for the Telugu font, then print; remove the frame after the dialog closes
      const ready = w?.document.fonts?.ready ?? Promise.resolve();
      Promise.race([ready, new Promise((r) => setTimeout(r, 4000))]).then(() => setTimeout(() => {
        w?.focus();
        w?.print();
        setTimeout(() => {
          frame.remove();
          resolve();
        }, 1000);
      }, 200));
    };
    frame.srcdoc = html;
    document.body.appendChild(frame);
  });
}
