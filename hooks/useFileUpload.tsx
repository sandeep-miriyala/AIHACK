import { useState, useRef, ChangeEvent } from "react";
import { analyzeText, type ProcessResult } from "@/lib/analyzeText";
import { canReadInBrowser, readDocumentInBrowser, type ReadProgress } from "@/lib/readDocumentInBrowser";

// Vercel refuses request bodies over 4.5 MB before our code runs, and answers
// with plain text ("Request Entity Too Large"). Keep server uploads under that.
export const SERVER_LIMIT_BYTES = 4 * 1024 * 1024;

type Result = ProcessResult;

/** A short, honest message for any non-JSON or failed server answer */
function serverError(status: number, text: string): string {
  if (status === 413 || /entity too large|payload too large/i.test(text))
    return "This file is too big to send to the server (limit 4 MB). PDF, Word and text files are read in your browser instead, at any size.";
  if (status === 504 || /timeout|timed out/i.test(text))
    return "The server took too long with this file. Try a smaller file.";
  if (status === 404) return "The upload service is not available right now.";
  return `The server could not read this file (error ${status}).`;
}

export function useFileUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [elapsedTime, setElapsedTime] = useState<number | null>(null);
  const [progress, setProgress] = useState<ReadProgress | null>(null);
  const [ocrLang, setOcrLang] = useState("tel+eng");
  const [maxOcrPages, setMaxOcrPages] = useState(10);
  const startTimeRef = useRef<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const pick = (f: File | undefined) => {
    if (!f) return;
    setFile(f);
    setDragOver(false);
    setError("");
    setResult(null);
    setElapsedTime(null);
    setProgress(null);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => pick(e.target.files?.[0]);
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    pick(e.dataTransfer.files?.[0]);
  };
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(true);
  };
  const handleDragLeave = () => setDragOver(false);

  const handleStop = () => abortRef.current?.abort();

  /** PowerPoint and other types: the server route, small files only */
  const uploadToServer = async (f: File): Promise<Result> => {
    if (f.size > SERVER_LIMIT_BYTES) {
      throw new Error(
        `This ${(f.size / 1048576).toFixed(1)} MB file is too big for the server (limit 4 MB). Save it as PDF and try again: PDFs are read in your browser at any size.`
      );
    }
    setProgress({ message: "Uploading…", percent: 30 });
    const formData = new FormData();
    formData.append("file", f);
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    const text = await res.text();
    let data: (Result & { error?: string }) | null = null;
    try {
      data = JSON.parse(text);
    } catch {
      console.error("[upload] non-JSON answer", res.status, text.slice(0, 200));
    }
    if (!res.ok || !data) throw new Error(data?.error ?? serverError(res.status, text));
    return data;
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a file first");
      return;
    }
    setLoading(true);
    setError("");
    setResult(null);
    setElapsedTime(null);
    startTimeRef.current = Date.now();
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    try {
      let data: Result;
      if (canReadInBrowser(file)) {
        const read = await readDocumentInBrowser(file, { ocrLang, maxOcrPages, onProgress: setProgress, signal: ctrl.signal });
        if (!read.text.replace(/\s/g, "")) {
          throw new Error(
            read.ocr
              ? "OCR found no text on these pages. Check the language choice, or try a clearer scan."
              : "No text found in this file."
          );
        }
        setProgress({ message: "Finding keywords and summary…", percent: 99 });
        // let the progress message paint before the (short) analysis blocks the page
        await new Promise((r) => setTimeout(r, 30));
        data = analyzeText(read.text, read.fileType);
        data.source = { characters: read.text.length, pages: read.pages, pagesRead: read.pagesRead, ocr: read.ocr };
      } else {
        data = await uploadToServer(file);
      }
      setResult(data);
      if (startTimeRef.current) setElapsedTime((Date.now() - startTimeRef.current) / 1000);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setError("Stopped.");
      } else {
        console.error("[upload] could not analyse", file.name, err);
        setError(err instanceof Error ? err.message : "Unknown error");
      }
    } finally {
      abortRef.current = null;
      setProgress(null);
      setLoading(false);
    }
  };

  return {
    file,
    error,
    result,
    loading,
    dragOver,
    elapsedTime,
    progress,
    ocrLang,
    setOcrLang,
    maxOcrPages,
    setMaxOcrPages,
    handleFileChange,
    handleDrop,
    handleDragOver,
    handleDragLeave,
    handleUpload,
    handleStop,
  };
}
