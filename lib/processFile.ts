import fs from "fs/promises";
import path from "path";
import os from "os";
import mammoth from "mammoth";
import Tesseract from "tesseract.js";
import { analyzeText, type ProcessResult } from "./analyzeText";
import pdfParse from "pdf-parse";
import pptx2json from "pptx2json";
import { v4 as uuidv4 } from "uuid";

const isVercel = !!process.env.VERCEL;

interface ImageInfo {
  dimensions?: string;
  format?: string | undefined;
}

const ALL_LANGS: LangOption[] = [
  { value: "ara", label: "Arabic", group: "other" },
  { value: "asm", label: "Assamese", group: "indic" },
  { value: "ben", label: "Bengali", group: "indic" },
  { value: "bod", label: "Bodo", group: "indic" },
  { value: "chi_sim", label: "Chinese (Simplified)", group: "cjk" },
  { value: "chi_tra", label: "Chinese (Traditional)", group: "cjk" },
  { value: "deu", label: "German", group: "latin" },
  { value: "eng", label: "English", group: "latin" },
  { value: "fra", label: "French", group: "latin" },
  { value: "guj", label: "Gujarati", group: "indic" },
  { value: "hin", label: "Hindi", group: "indic" },
  { value: "ita", label: "Italian", group: "latin" },
  { value: "jpn", label: "Japanese", group: "cjk" },
  { value: "kan", label: "Kannada", group: "indic" },
  { value: "kor", label: "Korean", group: "cjk" },
  { value: "mal", label: "Malayalam", group: "indic" },
  { value: "mar", label: "Marathi", group: "indic" },
  { value: "nep", label: "Nepali", group: "indic" },
  { value: "nld", label: "Dutch", group: "latin" },
  { value: "ori", label: "Odia", group: "indic" },
  { value: "osd", label: "Orientation and Script Detection (OSD)", group: "detection" },
  { value: "pan", label: "Punjabi", group: "indic" },
  { value: "por", label: "Portuguese", group: "latin" },
  { value: "rus", label: "Russian", group: "other" },
  { value: "san", label: "Sanskrit", group: "indic" },
  { value: "snd", label: "Sindhi", group: "indic" },
  { value: "spa", label: "Spanish", group: "latin" },
  { value: "swe", label: "Swedish", group: "latin" },
  { value: "tam", label: "Tamil", group: "indic" },
  { value: "tel", label: "Telugu", group: "indic" },
  { value: "tha", label: "Thai", group: "other" },
  { value: "tur", label: "Turkish", group: "latin" },
  { value: "urd", label: "Urdu", group: "other" },
  { value: "vie", label: "Vietnamese", group: "other" },
];


// Then, define your functions and exports below
interface LangOption {
  value: string;
  label: string;
  group: string;
} 

// Dynamically import and use pdf-poppler only outside Vercel:
async function pdfToImages(pdfPath: string): Promise<{ images: string[]; tempDir: string }> {
  if (isVercel) {
    throw new Error("pdf-poppler is not supported on Vercel");
  }
  const { Converter } = await import("pdf-poppler");

  const tempDir = path.join(os.tmpdir(), "tmp_pdf_images_" + uuidv4());
  await fs.mkdir(tempDir, { recursive: true });

  const converter = new Converter(pdfPath);
  await converter.convert({
    format: "png",
    out_dir: tempDir,
    out_prefix: "page",
    page_range: "1-",
  });

  const files = await fs.readdir(tempDir);
  const imageFiles = files
    .filter(f => f.startsWith("page") && f.endsWith(".png"))
    .map(f => path.join(tempDir, f));
  return { images: imageFiles, tempDir };
}

async function cleanupFiles(filePaths: string[], folder: string) {
  try {
    await Promise.all(filePaths.map(f => fs.unlink(f)));
    await fs.rmdir(folder, { recursive: true });
  } catch (err) {
    console.error("Error cleaning temp files:", err);
  }
}

async function ocrImages(imagePaths: string[], languages: string): Promise<string> {
  let fullText = "";
  for (const imgPath of imagePaths) {
    try {
      const { data: { text } } = await Tesseract.recognize(imgPath, languages, {
        logger: m => console.log(m.status, Math.floor(m.progress * 100) + "%"),
      });
      fullText += text + "\n";
    } catch (err) {
      console.error("OCR error on image:", imgPath, err);
    }
  }
  return fullText;
}
function chooseOcrLanguages(textSample: string): string {
  const detectedLangs = new Set<string>();

  // Example Unicode regexes or keywords per group (simplified)
  const langRegexes: Record<string, RegExp> = {
    indic: /[\u0900-\u097F\u0A00-\u0A7F\u0B00-\u0B7F\u0C00-\u0C7F\u0D00-\u0D7F]/, // Devanagari, Gurmukhi, Bengali, etc.
    cjk: /[\u4E00-\u9FFF\u3040-\u30FF\u31F0-\u31FF]/, // Common CJK blocks (Han, Hiragana, Katakana)
    latin: /[a-zA-Z]/, // Basic Latin Letters
    other: /./, // Default to include any if needed
  };

  // Check groups based on presence of their Unicode ranges in text
  for (const lang of ALL_LANGS) {
    const group = lang.group;
    if (group in langRegexes) {
      if (langRegexes[group].test(textSample)) {
        detectedLangs.add(lang.value);
      }
    }
  }

  // Always include 'eng' (English) as fallback
  detectedLangs.add("eng");

  // If none detected by regex, fallback to Sanskrit if Indic pattern found, else English
  if (detectedLangs.size === 1 && !detectedLangs.has("eng")) {
    detectedLangs.clear();
    if (/[\u0900-\u097F]/.test(textSample)) {
      detectedLangs.add("san");
    } else {
      detectedLangs.add("eng");
    }
  }

  return Array.from(detectedLangs).join("+");
}

export async function processFile(filePath: string): Promise<ProcessResult> {
  const buffer = await fs.readFile(filePath);

  const fileTypeModule = await import("file-type");
  const fromBuffer = fileTypeModule.fileTypeFromBuffer;
  if (!fromBuffer) throw new Error("file-type: fileTypeFromBuffer function not found");
  const detectedType = await fromBuffer(buffer);
  if (!detectedType) throw new Error("Unable to determine file type");
  const mime = detectedType.mime;
  const ext = detectedType.ext;

  let text = "";
  const imageInfo: ImageInfo = {};

  if (mime === "application/pdf" || ext === "pdf") {
    const data = await pdfParse(buffer);
    text = data.text.trim();

    if ((!text || text.trim().replace(/\s/g, "").length < 20) && !isVercel) {
      const { images, tempDir } = await pdfToImages(filePath);

      const sampleText = text || "";
      const languages = chooseOcrLanguages(sampleText) + "+eng";

      text = await ocrImages(images, languages);

      await cleanupFiles(images, tempDir);
    }
  } else if (
    mime === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    ext === "docx"
  ) {
    const result = await mammoth.extractRawText({ buffer });
    text = result.value;
  } else if (
    mime === "application/vnd.openxmlformats-officedocument.presentationml.presentation" ||
    ext === "pptx"
  ) {
    text = await new Promise<string>((resolve, reject) => {
      pptx2json.parse(
        filePath,
        null,
        (err: Error | null, data: { slides: { shapes?: { text?: string }[] }[] }) => {
          if (err) return reject(err);
          const slidesText = data.slides
            .map(slide =>
              slide.shapes ? slide.shapes.map(shape => shape.text || "").join(" ") : ""
            )
            .join("\n");
          resolve(slidesText);
        }
      );
    });
  } else {
    throw new Error(`Unsupported file type: ${mime}`);
  }

  if (!text.replace(/\s/g, "")) {
    throw new Error(
      "No text found in this file. If it is a scanned PDF (pages are pictures), open it on this page in a browser: it reads scanned pages with OCR on your device."
    );
  }
  const result = analyzeText(text, ext);
  return Object.keys(imageInfo).length ? { ...result, image_info: imageInfo } : result;
}
