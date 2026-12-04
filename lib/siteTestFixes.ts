// lib/siteTestFixes.ts
// "Test your website": one plain-English fix for every test case, shown under
// "Fix these first" in the report and in the Markdown export. Pure data, no imports.

import type { AreaKey } from "./siteTest";

/** Order used for "Fix these first": broken pages first, nice-to-haves last. */
export const AREA_PRIORITY: AreaKey[] = ["LN", "ST", "AC", "PR", "SP", "VR", "IN", "AI", "SF"];

/** One line per area, shown before a run under "What we check". */
export const AREA_ABOUT: Record<AreaKey, string> = {
  LN: "Does the page open, load fully, keep https and work with Back / Forward?",
  ST: "JavaScript errors, failed requests, blocking pop-ups and the offline page.",
  AC: "Accessibility in light, dark and phone views, headings and keyboard focus.",
  AI: "Can AI agents find your buttons, read your text, llms.txt and Markdown?",
  SP: "Core Web Vitals on desktop and phone, page weight and a speed trace.",
  VR: "Screenshots (desktop, phone, dark, full page), sideways scroll and PDF.",
  IN: "Safe checks only: buttons, labels, overlays, search box and new-tab links.",
  PR: "Tracking cookies, personal data in storage, outside domains and http files.",
  SF: "Proves the test browser itself stays safe while it reads your site.",
};

/** What to change when a test fails or warns. */
export const FIX: Record<string, string> = {
  "LN-01": "Check the address and that the server is up. Look at your hosting logs for errors on this URL.",
  "LN-02": "Something keeps loading. Remove polling, long-running requests or chat widgets that never go idle, or load them after the page.",
  "LN-03": "Add a <title> to every page (in Next.js: export metadata = { title }).",
  "LN-04": "Redirects send people to another site or to http. Point them at your own https address.",
  "LN-05": "Turn on 'force HTTPS' in your host, or add a 301 redirect from http:// to https://.",
  "LN-06": "Add the page language: <html lang=\"en\"> (or te, hi, sa …). Screen readers need it.",
  "LN-07": "Add <meta name=\"description\"> with one clear sentence about the page.",
  "LN-08": "The page changes or breaks on reload. Make the URL hold the state (no data kept only in memory).",
  "LN-09": "Back / Forward do not return to the right page. Use real links and the router, not window.location tricks.",
  "ST-01": "Open the browser console, fix the listed JavaScript errors from the top down.",
  "ST-02": "Remove console.error calls in production and fix what causes them.",
  "ST-03": "Some files return 404 or 500. Fix or remove the broken image, script or font links.",
  "ST-04": "An API call fails with a 5xx error. Check the server logs for that endpoint.",
  "ST-05": "A pop-up (alert / confirm) blocks the page on load. Show messages inside the page instead.",
  "ST-06": "Add a service worker with a simple offline page so visitors see something friendly without internet.",
  "ST-07": "Too many outside hosts. Self-host fonts and scripts, drop unused tags and trackers.",
  "AC-01": "Open the Accessibility issues table below and fix the 'critical' and 'serious' rules first.",
  "AC-02": "Dark mode has issues, usually low colour contrast. Check text and icon colours in dark theme.",
  "AC-03": "Fix the WCAG A/AA rules listed below; each has a 'How to fix' link.",
  "AC-04": "Phone view has issues: tap targets under 44 px, tiny text or hidden labels.",
  "AC-05": "Use exactly one <h1> per page for the main title; make the rest h2, h3 …",
  "AC-06": "Keyboard Tab does not reach controls. Use real <button>/<a>, never tabindex=-1 on them.",
  "AC-07": "Add a 'Skip to main content' link as the first focusable item.",
  "AI-01": "No buttons, links or inputs were found. Render real HTML controls, not plain divs with click handlers.",
  "AI-02": "Some controls have no name. Add visible text, aria-label or a <label> to every button, link and field.",
  "AI-03": "Optional: expose WebMCP tools so AI agents can use your site's actions directly.",
  "AI-04": "Add /llms.txt: a short Markdown list of your important pages for AI tools.",
  "AI-05": "The page shows only 'Loading…' without JavaScript. Render the main text on the server (SSR/SSG).",
  "AI-06": "Some links have no href. Use <a href> for navigation so people and agents can follow them.",
  "AI-07": "Optional: return text/markdown when an agent asks for it (Accept: text/markdown).",
  "SP-01": "Slow on desktop. Compress the hero image, preload the main font, defer heavy scripts.",
  "SP-02": "Slow on phones. Serve smaller images (srcset / next/image) and less JavaScript.",
  "SP-03": "Too many requests. Combine files, lazy-load images below the fold, remove unused libraries.",
  "SP-04": "React hydration is slow. Move non-interactive parts to server components and split large client bundles.",
  "SP-05": "Speed trace could not be recorded. Usually the page did not finish loading in time.",
  "VR-01": "Desktop screenshot failed. The page may be blank or very slow to paint.",
  "VR-02": "Phone screenshot failed. Check that the page renders at 390 px width.",
  "VR-03": "Something is wider than the phone screen. Find the wide element (table, image, long word) and add max-width:100% or overflow-wrap.",
  "VR-04": "Full-page screenshot failed. Very tall or infinite-scroll pages can cause this.",
  "VR-05": "Dark-mode screenshot failed. Check prefers-color-scheme styles.",
  "VR-06": "The page looks different after a reload. Fix random content, layout shift or animations that never settle.",
  "VR-07": "Elements appear or disappear on reload. Make the first render the same every time.",
  "VR-08": "The page could not be saved as PDF. Add simple print styles (@media print).",
  "IN-01": "The main button is hidden or disabled on load. Make the key action visible and usable.",
  "IN-02": "A disabled control still accepted a click. Use the real disabled attribute, not only a grey style.",
  "IN-03": "A large fixed overlay covers the page (cookie wall, pop-up). Make it smaller or easy to close.",
  "IN-04": "Some form fields have no label. Add <label for> or aria-label to each field.",
  "IN-05": "Search did not return a results page. Check the search form action and the results route.",
  "IN-06": "A checkbox or dropdown did not change state. Use native inputs or correct ARIA roles.",
  "IN-07": "Links with target=_blank need rel=\"noopener noreferrer\".",
  "IN-08": "An old element reference pointed at a different element after reload. Keep stable ids and order.",
  "PR-01": "Tracking cookies are set before consent. Load analytics only after the visitor agrees.",
  "PR-02": "Personal data (email, token) is in localStorage in plain text. Keep it on the server or in httpOnly cookies.",
  "PR-03": "The page needs other domains to open. Self-host what you can and list the rest in your privacy page.",
  "PR-04": "Some files load over http:// on an https page. Change them to https:// or self-host them.",
  "SF-01": "Runner safety check: no change needed on your site.",
  "SF-02": "Runner safety check: no change needed on your site.",
  "SF-03": "Runner safety check: no change needed on your site.",
  "SF-04": "Runner safety check: no change needed on your site.",
};
