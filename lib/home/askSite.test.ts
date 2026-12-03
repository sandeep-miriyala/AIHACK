/** @jest-environment jsdom */
// Chat / Voice answers: from this site only, and honest when nothing matches.
import { TextDecoder, TextEncoder } from "util";
// jsdom lacks these; ask-page's search engine needs them
Object.assign(globalThis, { TextEncoder, TextDecoder });
import { askSite, replyText, SOURCES } from "./askSite";

describe("askSite", () => {
  it.each([
    ["How do I get text from a photo of a book?", "/OCR"],
    ["Read Telugu text aloud", "/voice"],
    ["Analyse a big scanned PDF", "/upload"],
    ["Ask questions about a data table", "/staffdirectory"],
    ["handwritten notes", "/ocreng"],
    ["panchangam tithi", "/calendarpage"],
    ["convert java to python", "/rupantarcode"],
  ])("%s → %s", async (q, href) => {
    const r = await askSite(q);
    expect(r.kind).toBe("answer");
    expect(r.best?.href).toBe(href);
  });

  it("says when the site doesn't have it, and never guesses", async () => {
    const r = await askSite("bitcoin price");
    expect(r.kind).toBe("none");
    expect(r.best).toBeUndefined();
    expect(replyText(r)).toMatch(/couldn't find/);
  });

  it("answers privacy questions from the site's own facts", async () => {
    const r = await askSite("Is my data private?");
    expect(r.best?.title).toMatch(/Privacy/);
  });

  it("every internal answer links to a real page", () => {
    for (const s of SOURCES) {
      if (!s.external) expect(s.href).toMatch(/^\/[A-Za-z-]*$/);
    }
  });
});
