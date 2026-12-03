/** @jest-environment node */
import { renderToStaticMarkup } from "react-dom/server";
import PageIntro from "./PageIntro";

describe("PageIntro (while the tool loads)", () => {
  test("says the tool is loading and links back, without a second <h1>", () => {
    const html = renderToStaticMarkup(<PageIntro href="/calendarpage" />);
    expect(html).toContain("Loading Panchanga Calendar");
    expect(html).not.toContain("<h1");
    expect(html).toContain('href="/"');
    expect(html).toContain('href="/llms.txt"');
  });
  test("renders nothing for an unknown page", () => {
    expect(renderToStaticMarkup(<PageIntro href="/nope" />)).toBe("");
  });
});
