// ─────────────────────────────────────────────────────────────────────────────
// "Tech behind this page": what each AksharaTantra page is built with, read from
// the page's real imports and API routes (not marketing). Shown by ModuleFrame
// under every tool page, folded, next to "How to use".
//
// runs:  "browser" = everything happens on the visitor's device
//        "browser+server" = mostly on the device, one step on our server
//        "server" = the work happens on our server (nothing is stored)
// When a page gets a new library or API, add one line here.
// ─────────────────────────────────────────────────────────────────────────────

export type Runs = "browser" | "browser+server" | "server";
export type TechItem = { name: string; role: string };
export type PageTech = { runs: Runs; items: TechItem[] };

/** Under every page: the frame, menus, assistant and hosting. */
export const SHARED_TECH: TechItem[] = [
  { name: "Next.js 16 + React 19", role: "pages, routing and the installable app (PWA, works offline)" },
  { name: "YuktAI 6", role: "UI parts, icons, accessibility fixes and the page assistant" },
  { name: "Vercel", role: "hosting; the few server parts run as Vercel Functions" },
];

export const RUNS_LABEL: Record<Runs, string> = {
  browser: "Runs in your browser: nothing is uploaded",
  "browser+server": "Mostly in your browser, one step on our server (nothing is stored)",
  server: "Runs on our server in a throwaway sandbox (nothing is stored)",
};

const TESSERACT: TechItem = { name: "Tesseract.js", role: "OCR engine compiled to WebAssembly, reads 34+ scripts on your device" };
const WORKER: TechItem = { name: "Web Workers", role: "heavy work runs off the main thread, so the page stays responsive" };
const CANVAS: TechItem = { name: "HTML Canvas", role: "cleans and resizes images before reading them" };
const PDFJS: TechItem = { name: "pdf.js (Mozilla)", role: "opens PDF files in the browser" };
const SPEECH: TechItem = { name: "Web Speech API", role: "built-in browser voices and microphone typing" };

export const PAGE_TECH: Record<string, PageTech> = {
  // ── Yuktai ──
  "/staffdirectory": {
    runs: "browser+server",
    items: [
      { name: "YuktAI Grid", role: "the agentic data grid: plain-English filters, totals and outliers" },
      { name: "Rust → WebAssembly", role: "fast search and maths over lakhs of rows on your device" },
      { name: "TanStack Query", role: "API data: cached, retried and shared between parts of the page" },
      { name: "Python FastAPI + Neon Postgres", role: "the one server part: 10 lakh demo employee rows, behind /api/employees" },
    ],
  },
  "/about": {
    runs: "browser",
    items: [
      { name: "YuktAI library", role: "the components, icons and agents described on this page" },
      { name: "/api/xerj-badge", role: "same-origin copy of the XERJ contributor badge" },
    ],
  },
  "/yuktai": {
    runs: "browser",
    items: [
      { name: "YuktAI 6 live demos", role: "each guide runs the real package, so you can copy working code" },
      { name: "WebAssembly", role: "in-browser search used by the demos" },
      SPEECH,
    ],
  },
  // ── Web Testing ──
  "/test-your-website": {
    runs: "server",
    items: [
      { name: "agent-browser (Vercel Labs)", role: "drives a real Chrome and runs the 59 checks" },
      { name: "Vercel Sandbox", role: "a throwaway cloud computer for each test, deleted afterwards" },
      { name: "axe-core", role: "the accessibility rules (WCAG A/AA) inside agent-browser" },
      { name: "Core Web Vitals", role: "LCP, CLS, INP, TTFB and FCP on desktop and phone" },
      { name: "YuktAI Grid", role: "search, sort and phone cards for the result tables" },
      { name: "localStorage", role: "remembers your last score, only in this browser" },
    ],
  },
  // ── OCR ──
  "/Ocrwork": {
    runs: "browser",
    items: [
      TESSERACT,
      { name: "pdf.js (pdfjs-dist)", role: "turns each PDF page into an image for OCR" },
      { name: "Browser print → PDF", role: "makes the typed PDF with correct Telugu and Sanskrit conjuncts" },
      { name: "JSZip", role: "packs the EPUB export" },
      WORKER,
      CANVAS,
    ],
  },
  "/OCR": {
    runs: "browser",
    items: [
      TESSERACT,
      { name: "PaddleOCR on ONNX Runtime Web", role: "a second OCR model, run with WebAssembly" },
      { name: "LlamaIndex", role: "builds a small search index so you can ask questions of the text" },
      CANVAS,
    ],
  },
  "/aksharadrishti": {
    runs: "browser",
    items: [
      { ...TESSERACT, role: "OCR with several languages at once, for mixed-script pages" },
      { name: "Noto fonts", role: "draw the result in every script for the PNG export" },
      WORKER,
      CANVAS,
    ],
  },
  "/ocreng": {
    runs: "browser",
    items: [
      { name: "Transformers.js (Hugging Face)", role: "TrOCR handwriting models, downloaded once and run on your device (ONNX)" },
      { ...TESSERACT, role: "fallback reader when a model is not available" },
      { name: "JSZip", role: "downloads all results in one file" },
      CANVAS,
    ],
  },
  "/Sanskrit": {
    runs: "browser+server",
    items: [
      { ...TESSERACT, role: "reads Devanagari Sanskrit pages" },
      { name: "Transformers.js", role: "language models in the browser" },
      PDFJS,
      { name: "Mammoth", role: "reads Word (.docx) files" },
      { name: "html2canvas", role: "saves the reading view as an image" },
      { name: "Python FastAPI", role: "search over the uploaded text (/api/main)" },
    ],
  },
  "/vedha": {
    runs: "browser",
    items: [
      { ...TESSERACT, role: "reads Sanskrit and Telugu Vedic pages (loaded from a CDN)" },
      { name: "Swara marks", role: "udatta / anudatta pitch accents drawn with CSS" },
      { name: "localStorage", role: "keeps your books in this browser" },
    ],
  },
  "/upload": {
    runs: "browser+server",
    items: [
      PDFJS,
      { name: "Mammoth", role: "reads Word (.docx) files" },
      { ...TESSERACT, role: "reads scanned pages inside PDFs" },
      { name: "compromise", role: "small English language toolkit for summaries" },
      { name: "Python FastAPI", role: "search and questions over the book (/api/main), PowerPoint reading (/api/upload)" },
      WORKER,
    ],
  },
  "/onecrdb": {
    runs: "browser",
    items: [{ name: "IndexedDB", role: "a database inside your browser that keeps saved OCR results" }],
  },
  // ── Language AI ──
  "/voice": {
    runs: "browser+server",
    items: [
      SPEECH,
      { name: "VITS neural voices (vits-web)", role: "natural voices generated on your device" },
      { name: "/api/tts and /api/indic-tts", role: "server proxy to Google Translate voices for Indic languages" },
      { name: "mp4-muxer", role: "saves the audio with captions as a video file" },
    ],
  },
  "/kosha": {
    // The page itself is "AksharaKosha", a finance tracker (see the header of src/app/kosha/page.tsx)
    runs: "browser",
    items: [
      { ...TESSERACT, role: "bill scanner: reads a receipt photo and fills the amount" },
      { name: "Keyword engine (TypeScript)", role: "puts each expense in a category from its note" },
      { name: "Chrome built-in AI (window.ai), with a maths fallback", role: "monthly spending tips, on your device" },
      { name: "localStorage + IndexedDB", role: "your expenses and budget stay in this browser" },
    ],
  },
  // ── Create ──
  "/posters": {
    runs: "browser",
    items: [
      { name: "html2canvas", role: "turns the poster into a print-ready PNG" },
      { name: "Cropper.js", role: "crop and fit your photo" },
      { name: "qrcode.js", role: "adds a QR code to the poster" },
      SPEECH,
      { name: "IndexedDB", role: "keeps your designs in this browser" },
    ],
  },
  "/badge": {
    runs: "browser",
    items: [{ name: "HTML Canvas", role: "draws each certificate and saves it as an image" }],
  },
  "/ebook": {
    runs: "browser+server",
    items: [
      { name: "pdf.js + JSZip (from cdnjs)", role: "read your PDF and Word files in the browser" },
      { ...SPEECH, role: "type by speaking" },
      { name: "Camera (getUserMedia)", role: "photograph a page into the book" },
      { name: "/api/tts", role: "read the book aloud" },
    ],
  },
  "/calendarpage": {
    runs: "browser",
    items: [
      { name: "Panchanga maths in TypeScript", role: "tithi and nakshatra worked out on your device" },
      { name: "localStorage", role: "keeps your events in this browser" },
    ],
  },
  "/Media": {
    runs: "browser",
    items: [{ name: "HTML5 video", role: "plays the walkthrough" }],
  },
  // ── More ──
  "/rupantarcode": {
    runs: "browser",
    items: [{ name: "Rule-based converter (TypeScript)", role: "turns Java, C#, JavaScript and SQL into Python, offline, without AI" }],
  },
  "/smsparser": {
    runs: "browser",
    items: [
      { name: "Regular expressions", role: "read amounts, dates and accounts from bank SMS" },
      { name: "Blob download", role: "saves the CSV without any server" },
    ],
  },
  "/codeagent": {
    runs: "browser",
    items: [{ name: "Local rule engine", role: "checks C# code with regular-expression rules; code never leaves the page" }],
  },
  "/kyc": {
    runs: "browser",
    items: [TESSERACT, WORKER, CANVAS],
  },
  "/chess": {
    runs: "browser",
    items: [{ name: "React + TypeScript", role: "board, rules and a small move-evaluation engine" }],
  },
  "/ipl": {
    runs: "browser",
    items: [{ name: "HTML Canvas", role: "the game is drawn frame by frame" }],
  },
  "/user": {
    runs: "browser",
    items: [{ name: "YuktAI UI", role: "searchable directory built from YuktAI components" }],
  },
};

/** File name of a page's demo video: "/Ocrwork" → "ocrwork" (public/videos/ocrwork.webm). */
export const videoSlug = (href: string) => href.replace(/^\//, "").toLowerCase() || "home";
