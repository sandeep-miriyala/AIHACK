// ─────────────────────────────────────────────────────────────────────────────
// Ask AksharaTantra: the home page's Chat and Voice modes.
//
// • Answers come only from this site's own page list (lib/site-content.ts) and a
//   few facts about it. Never a guess: when nothing matches well, it says so and
//   points to the closest tools.
// • Search is yuktai's own engine: @yuktishaalaa/ask-page's BM25 search, in Rust
//   (WebAssembly) with a TypeScript twin. It runs in the browser; the question is
//   not sent anywhere.
// • Questions in Indian languages: the browser's own translator (Chrome's
//   Translator API, on the device) turns them into English when it can.
// ─────────────────────────────────────────────────────────────────────────────
import { PAGES, SITE, DEVELOPER_RESOURCES, type SitePage } from "@/lib/site-content";

export type Source = {
  title: string;
  href: string;
  external?: boolean;
  tagline: string;
  summary: string;
  steps?: string[];
  group: string;
  /** extra search words (facts only; pages use ALSO) */
  also?: string;
};

export type Reply = {
  kind: "answer" | "partial" | "none";
  best?: Source;
  more: Source[];
  /** the question in English, when it was translated */
  translated?: string;
};

// Extra words people use for each tool, so "read aloud" finds Text to Speech
const ALSO: Record<string, string> = {
  "/staffdirectory": "data grid table employees salary filter sort query spreadsheet excel csv rust webassembly agent plain english questions",
  "/about": "yuktai toolkit library framework accessibility wcag icons features what is yuktai",
  "/yuktai": "yuktai demos examples code library npm try",
  "/test-your-website": "website test audit accessibility seo performance lighthouse links broken check url report",
  "/aksharadrishti": "ocr image photo scan picture text extract mixed languages",
  "/OCR": "ocr scan photo picture book page text extract image to text read printed",
  "/ocreng": "handwriting handwritten notes trocr written by hand",
  "/upload": "pdf word docx document upload analyse analyze keywords summary scanned book large file questions rag",
  "/voice": "speech tts read aloud speak audio voice listen pronounce mp3",
  "/Sanskrit": "sanskrit transliteration devanagari meaning pronunciation shloka",
  "/vedha": "vedic veda swara accent manuscript sanskrit ocr",
  "/kosha": "dictionary meaning word translate synonyms",
  "/posters": "poster design flyer image print qr festival greeting",
  "/badge": "certificate award print pdf template bulk names",
  "/ebook": "ebook epub book publish cover kindle",
  "/calendarpage": "calendar panchangam panchanga tithi nakshatra events planner festival date",
  "/Media": "video walkthrough demo media",
  "/rupantarcode": "convert code python java csharp javascript sql",
  "/smsparser": "sms bank messages transactions csv expenses",
  "/codeagent": "dotnet csharp code review",
  "/kyc": "kyc identity aadhaar pan card details",
};

// Facts about the site itself, answered like a page
const FACTS: Source[] = [
  {
    title: "Is AksharaTantra free? Do I need an account?",
    href: "/about", group: "About this site",
    tagline: "Free, open source, no sign-up",
    summary: "Yes. Every tool is free and open source, with no sign-up and no API keys. Most tools run fully in your browser.",
    also: "cost pay paid charge login register",
  },
  {
    title: "Privacy: where do my files and questions go?",
    href: "/about", group: "About this site",
    tagline: "Your files stay on your device",
    summary: "Images, PDFs and text are read in your browser and stay on your device. This chat searches the site in your browser too; your question is not sent anywhere.",
    also: "private privacy data safe secure upload server stored tracking",
  },
  {
    title: "Which languages are supported?",
    href: "/aksharadrishti", group: "About this site",
    tagline: "34+ languages",
    summary: "OCR reads 34+ languages, including Telugu, Sanskrit, Hindi, Tamil, Kannada, Malayalam, Bengali and English. Text to Speech speaks 30+ languages. Menus come in English and 6 Indian languages.",
  },
  {
    title: "Who made AksharaTantra?",
    href: "/about", group: "About this site",
    tagline: "Made by Sandeep Miriyala",
    summary: `${SITE.name} is built by Sandeep Miriyala in personal time, on the open-source YuktAI framework (sandeep-miriyala.github.io/yuktai).`,
  },
  {
    title: "Does it work offline?",
    href: "/OCR", group: "About this site",
    tagline: "Installable app, offline after the first visit",
    summary: "Yes. AksharaTantra can be installed as an app, and OCR, Text to Speech and most tools keep working offline after the first visit.",
    also: "install app pwa phone internet",
  },
];

const pageSource = (p: SitePage): Source => ({
  title: p.title, href: p.href, tagline: p.tagline, summary: p.summary, steps: p.steps, group: p.group,
});

export const SOURCES: Source[] = [
  ...PAGES.filter((p) => p.href !== "/").map(pageSource),
  // facts carry their own search words, so they don't take a page's
  ...FACTS,
  ...DEVELOPER_RESOURCES.map((r) => ({
    title: r.title, href: r.url, external: true, tagline: "For developers", summary: r.desc, group: "Developers",
  })),
];

const passageOf = (s: Source) =>
  [s.title, s.tagline, s.summary, ...(s.steps ?? []), s.group, s.also ?? ALSO[s.href] ?? ""].join(". ");

/** Starter questions shown under the box */
export const STARTERS = [
  "How do I get text from a photo of a book?",
  "Read Telugu text aloud",
  "Analyse a big scanned PDF",
  "Ask questions about a data table",
  "Is my data private?",
];

// ── the search engine (loaded once, on the first question) ───────────────────
type Engine = Awaited<ReturnType<typeof import("@yuktishaalaa/ask-page")["createSearchEngine"]>>;
let enginePromise: Promise<{ engine: Engine; keyword: number; minCoverage: number }> | null = null;

function loadEngine() {
  enginePromise ??= import("@yuktishaalaa/ask-page").then(async (m) => {
    const engine = await m.createSearchEngine(m.ASK_CORE_WASM_BASE64);
    engine.reset();
    engine.addPassages(SOURCES.map(passageOf));
    return { engine, keyword: m.MODE_KEYWORD, minCoverage: m.MIN_COVERAGE };
  });
  return enginePromise;
}

/** Warm the engine up while the visitor is still typing */
export function prepareAsk() {
  loadEngine().catch((e) => console.error("[ask] search engine did not load", e));
}

export function engineKind(): Promise<string> {
  return loadEngine().then(({ engine }) => (engine.kind === "rust-wasm" ? "Rust (WebAssembly)" : "TypeScript"));
}

// ── translation (Chrome's on-device Translator API, when present) ────────────
type TranslatorLike = { translate(s: string): Promise<string> };
type TranslatorApi = {
  availability(o: { sourceLanguage: string; targetLanguage: string }): Promise<string>;
  create(o: { sourceLanguage: string; targetLanguage: string }): Promise<TranslatorLike>;
};
const translators = new Map<string, Promise<TranslatorLike | null>>();

function translator(from: string, to: string): Promise<TranslatorLike | null> {
  const key = `${from}>${to}`;
  if (!translators.has(key)) {
    const api = (globalThis as unknown as { Translator?: TranslatorApi }).Translator;
    translators.set(
      key,
      !api
        ? Promise.resolve(null)
        : api
            .availability({ sourceLanguage: from, targetLanguage: to })
            .then((a) => (a === "unavailable" ? null : api.create({ sourceLanguage: from, targetLanguage: to })))
            .catch(() => null)
    );
  }
  return translators.get(key)!;
}

/** Text in another language → English (null when the browser can't) */
export async function toEnglish(text: string, lang: string): Promise<string | null> {
  if (lang === "en") return text;
  const t = await translator(lang, "en");
  return t ? t.translate(text).catch(() => null) : null;
}

/** English → the visitor's language (the text unchanged when the browser can't) */
export async function fromEnglish(text: string, lang: string): Promise<string> {
  if (lang === "en") return text;
  const t = await translator("en", lang);
  return t ? t.translate(text).catch(() => text) : text;
}

/** A question in a non-Latin script was typed or spoken */
export const looksEnglish = (s: string) => !/[ऀ-෿]/.test(s);

// ── ask ──────────────────────────────────────────────────────────────────────
export async function askSite(question: string, lang = "en"): Promise<Reply> {
  const q = question.trim().slice(0, 300);
  if (!q) return { kind: "none", more: [] };

  let english = q;
  let translated: string | undefined;
  if (!looksEnglish(q) || lang !== "en") {
    const t = await toEnglish(q, lang === "en" ? guessLang(q) : lang);
    if (t && t.trim()) {
      english = t;
      if (t.trim().toLowerCase() !== q.toLowerCase()) translated = t;
    }
  }

  const { engine, keyword, minCoverage } = await loadEngine();
  const { hits } = engine.search(english, null, keyword as 0, 5);
  const found = hits.filter((h) => h.bm25 > 0);
  if (!found.length) return { kind: "none", more: closest(), translated };

  // under a third of the question's words found: too weak to show as an answer
  if (found[0].coverage < 0.34) return { kind: "none", more: closest(), translated };
  const best = SOURCES[found[0].doc];
  const more = found.slice(1, 4).map((h) => SOURCES[h.doc]).filter((s) => s.href !== best.href);
  const kind = found[0].coverage >= minCoverage ? "answer" : "partial";
  return { kind, best, more, translated };
}

/** The main tools, for "I couldn't find that" */
function closest(): Source[] {
  return ["/OCR", "/voice", "/upload", "/staffdirectory"].map((h) => SOURCES.find((s) => s.href === h)!).filter(Boolean);
}

/** Script of a question → language code for the translator */
function guessLang(s: string): string {
  if (/[ఀ-౿]/.test(s)) return "te";
  if (/[஀-௿]/.test(s)) return "ta";
  if (/[ಀ-೿]/.test(s)) return "kn";
  if (/[ഀ-ൿ]/.test(s)) return "ml";
  if (/[ঀ-৿]/.test(s)) return "bn";
  if (/[ऀ-ॿ]/.test(s)) return "hi";
  return "en";
}

/** One short spoken / plain-text answer */
export function replyText(r: Reply): string {
  if (r.kind === "none" || !r.best) {
    return "I couldn't find that on AksharaTantra. Try one of the main tools: Text Reader, Text to Speech, Book Digitizer or the Agentic Grid.";
  }
  const lead = r.kind === "partial" ? "This looks closest: " : "";
  const b = r.best;
  const how = b.steps?.length ? ` How: ${b.steps.join(" ")}` : "";
  return `${lead}${b.title}. ${b.summary}${how}`;
}
