// ─────────────────────────────────────────────────────────────────────────────
// Writes webreel.config.json: one short demo video per tool page in
// lib/site-content.ts. Run again after adding a page: node scripts/webreel-config.mjs
//   Every video: open the page with ?tour=1 (opens "How to use" and "Tech behind
//   this page"), point at the title, the steps and the tech, then scroll through the tool.
//   A few pages get extra safe steps (typing only, never submitting) from EXTRA below.
//   Note: a "type" step types into the field the previous "click" focused (no selector,
//   webreel would look for the typed text as an element).
// ─────────────────────────────────────────────────────────────────────────────
import { readFileSync, writeFileSync } from "node:fs";

const src = readFileSync("lib/site-content.ts", "utf8");
// Split the PAGES list into one chunk per page and note whether it has "How to use" steps
const chunks = src.split(/(?=\{\s*\n?\s*href: ")/);
const pages = [];
for (const c of chunks) {
  const m = c.match(/^\{\s*\n?\s*href: "([^"]+)"/);
  if (!m || m[1] === "/") continue;
  pages.push({ href: m[1], hasSteps: /\bsteps:\s*\[/.test(c.split(/\n\s*\},?\s*\n/)[0]) });
}

const HOW = "details.at-module__how:not(.at-module__tech):not(.at-module__demo) > summary";
const EXTRA = {
  "/test-your-website": [
    { action: "click", selector: "input[inputmode=url]", delay: 300 },
    { action: "type", text: "https://example.com", delay: 900 },
  ],
  "/voice": [
    { action: "click", selector: "textarea", delay: 300 },
    { action: "type", text: "నమస్కారం. అక్షరతంత్రకు స్వాగతం.", delay: 1500 },
  ],
};

const videos = {};
for (const p of pages) {
  const slug = p.href.replace(/^\//, "").toLowerCase();
  const steps = [
    { action: "wait", selector: ".at-module__title", timeout: 20000 },
    { action: "pause", ms: 1000 },
    { action: "moveTo", selector: ".at-module__title", delay: 1200 },
    ...(p.hasSteps ? [{ action: "moveTo", selector: HOW, delay: 2200 }] : []),
    { action: "moveTo", selector: "details.at-module__tech > summary", delay: 2400 },
    { action: "scroll", y: 450, delay: 1500 },
    ...(EXTRA[p.href] ?? []),
    { action: "scroll", y: 500, delay: 1500 },
    { action: "scroll", y: -2000, delay: 1000 },
  ];
  videos[slug] = { url: `${p.href}?tour=1`, output: `${slug}.webm`, fps: 20, quality: 35, thumbnail: { time: 4 }, steps };
}

const config = {
  $schema: "https://webreel.dev/schema/v1.json",
  outDir: "public/videos/",
  baseUrl: "http://localhost:3000",
  viewport: { width: 1280, height: 800 },
  defaultDelay: 500,
  videos,
};
writeFileSync("webreel.config.json", JSON.stringify(config, null, 2) + "\n");
console.log(`webreel.config.json: ${pages.length} videos (${pages.filter((p) => p.hasSteps).length} with "How to use")`);
