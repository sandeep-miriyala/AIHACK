// Text → keywords, highlights, summary and entities, chunk by chunk.
// Pure functions: the same code runs in the browser (Document Upload page) and
// on the server (/api/upload). Works for Indian scripts too: words are matched
// with Unicode letter/mark classes, not \w (which only knows a–z).
import nlp from "compromise";

export const CHUNK_SIZE = 20000;
export const CHUNK_OVERLAP = 500;

export interface ChunkEntities {
  people: string[];
  organizations: string[];
  numbers: string[];
  dates: string[];
}

export interface ChunkAnalysis {
  chunk_number: number;
  keywords: string[];
  highlights: string[];
  summary: string[];
  entities: ChunkEntities;
}

export interface ProcessResult {
  total_chunks: number;
  file_type: string;
  image_info?: { dimensions?: string; format?: string };
  analysis: ChunkAnalysis[];
  final_summary: string;
  /** Extra facts the page can show: pages read, OCR used, characters */
  source?: { pages?: number; pagesRead?: number; ocr?: boolean; characters: number };
}

// Letters + combining marks (Telugu vowel signs, virama) + digits
const WORD = /[\p{L}\p{M}\p{N}]+/gu;
// Short English and Telugu function words that make poor keywords
const STOP = new Set(
  (
    "the a an and or of to in on at for is are was were be been it this that with as by from not no but if then so " +
    "he she they we you i his her their our your its which who what when where how all any can will would shall " +
    "మరియు ఈ ఆ ఒక అని కూడా లో కి కు ను తో గా అది ఇది వారు నేను మేము మీరు అతను ఆమె ఉంది ఉన్న లేదు కాదు అయితే"
  ).split(" ")
);

export function extractKeywords(text: string, maxCount = 10): string[] {
  const freq = new Map<string, number>();
  for (const m of text.toLowerCase().matchAll(WORD)) {
    const w = m[0];
    if (w.length < 2 || STOP.has(w) || /^\p{N}+$/u.test(w)) continue;
    freq.set(w, (freq.get(w) ?? 0) + 1);
  }
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, maxCount)
    .map(([w]) => w);
}

/** Sentences: . ? ! and the Indic danda (। ॥); blank lines also end one */
export function splitSentences(text: string): string[] {
  const seen = new Set<string>();
  return text
    .split(/(?<=[.?!।॥])\s+|\n\s*\n/u)
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter((s) => s.length > 1 && !seen.has(s) && !!seen.add(s)); // repeated headers / OCR lines once
}

export function extractiveSummarize(text: string, maxCount = 3): string[] {
  const sentences = splitSentences(text);
  if (sentences.length <= maxCount) return sentences;
  const freq = new Map<string, number>();
  for (const w of extractKeywords(text, 60)) freq.set(w, (freq.get(w) ?? 0) + 1);
  for (const m of text.toLowerCase().matchAll(WORD)) if (freq.has(m[0])) freq.set(m[0], freq.get(m[0])! + 1);
  const scored = sentences.map((sentence, i) => {
    const words = sentence.toLowerCase().match(WORD) ?? [];
    let score = 0;
    for (const w of words) score += freq.get(w) ?? 0;
    // Very long "sentences" (OCR lines without punctuation) should not always win
    return { sentence: sentence.length > 400 ? sentence.slice(0, 400) + "…" : sentence, i, score: score / Math.sqrt(words.length + 1) };
  });
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, maxCount)
    .sort((a, b) => a.i - b.i)
    .map((s) => s.sentence);
}

export function extractHighlights(text: string, maxCount = 3): string[] {
  const summarized = extractiveSummarize(text, maxCount);
  return summarized.length ? summarized : splitSentences(text).slice(0, maxCount);
}

export function extractEntities(text: string): ChunkEntities {
  const dates = text.match(/\b(?:\d{1,2}[/.-]){2}\d{2,4}\b|\b\d{4}[/.-]\d{1,2}[/.-]\d{1,2}\b/g) ?? [];
  // compromise only understands English; skip it when there is (almost) no Latin text
  const latin = (text.match(/[A-Za-z]/g) ?? []).length;
  if (latin < 200) {
    const numbers = Array.from(new Set(text.match(/\b\d[\d,.]*\b/g) ?? [])).slice(0, 30);
    return { people: [], organizations: [], numbers, dates };
  }
  const doc = nlp(text);
  return {
    people: doc.people().out("array"),
    organizations: doc.organizations().out("array"),
    numbers: doc.numbers().out("array"),
    dates,
  };
}

export function chunkText(text: string, chunkSize = CHUNK_SIZE, overlap = CHUNK_OVERLAP): string[] {
  const chunks: string[] = [];
  let start = 0;
  while (start < text.length) {
    chunks.push(text.slice(start, start + chunkSize).trim());
    if (start + chunkSize >= text.length) break;
    start += chunkSize - overlap;
  }
  return chunks.filter(Boolean);
}

export function analyzeText(text: string, fileType: string): ProcessResult {
  const analysis = chunkText(text).map((chunk, idx) => ({
    chunk_number: idx + 1,
    keywords: extractKeywords(chunk, 12),
    highlights: extractHighlights(chunk, 4),
    summary: extractiveSummarize(chunk, 3),
    entities: extractEntities(chunk),
  }));
  return {
    total_chunks: analysis.length,
    file_type: fileType,
    analysis,
    final_summary: analysis.map((a) => a.summary.join(" ")).join(" "),
    source: { characters: text.length },
  };
}
