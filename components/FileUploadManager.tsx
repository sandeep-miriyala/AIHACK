import FileUpload from "@/components/FileUpload";
import FileInfo from "@/components/FileInfo";
import ErrorMessage from "@/components/ErrorMessage";
import AnalysisSummary from "@/components/AnalysisSummary";
import GoToTopButton from "@/components/GoToTopButton";
import { useFileUpload } from "@/hooks/useFileUpload";

// Languages for scanned pages (traineddata in public/tessdata)
const OCR_LANGS: [string, string][] = [
  ["tel+eng", "Telugu + English"],
  ["tel", "Telugu"],
  ["san+eng", "Sanskrit + English"],
  ["hin+eng", "Hindi + English"],
  ["tam+eng", "Tamil + English"],
  ["kan+eng", "Kannada + English"],
  ["mal+eng", "Malayalam + English"],
  ["eng", "English"],
];
const OCR_PAGES = [5, 10, 25, 50, 100, 500];

export default function FileUploadManager() {
  const {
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
  } = useFileUpload();

  const src = result?.source;

  return (
    <>
      <FileUpload
        file={file}
        loading={loading}
        onFileChange={handleFileChange}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onUpload={handleUpload}
        dragOver={dragOver}
      />
      <FileInfo file={file} />

      <fieldset className="uploadOptions" disabled={loading}>
        <legend>If the PDF is scanned pages (photos of a book)</legend>
        <label>
          <span>Language</span>
          <select value={ocrLang} onChange={(e) => setOcrLang(e.target.value)}>
            {OCR_LANGS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        <label>
          <span>Read the first</span>
          <select value={maxOcrPages} onChange={(e) => setMaxOcrPages(Number(e.target.value))}>
            {OCR_PAGES.map((n) => <option key={n} value={n}>{n} pages</option>)}
          </select>
        </label>
        <p className="uploadNote">
          PDF, Word and text files are read in your browser and never leave your device, so there is no size limit.
          Scanned pages are read with OCR, about 5 to 15 seconds a page.
        </p>
      </fieldset>

      {loading && progress && (
        <div className="uploadProgress" role="status" aria-live="polite">
          <progress max={100} value={progress.percent} aria-label="Progress" />
          <span>{progress.message}</span>
          <button type="button" className="uploadStop" onClick={handleStop}>Stop</button>
        </div>
      )}

      {error && <ErrorMessage message={error} />}
      {src && (
        <p className="uploadSource">
          {src.ocr
            ? `Read ${src.pagesRead} of ${src.pages} scanned pages with OCR`
            : src.pages
              ? `Read the text of all ${src.pages} pages`
              : "Read the whole file"}
          {` · ${src.characters.toLocaleString("en-IN")} characters, all on this device.`}
        </p>
      )}
      {result && (
        <AnalysisSummary result={result} loading={loading} elapsedTime={elapsedTime} />
      )}
      <GoToTopButton />
    </>
  );
}
