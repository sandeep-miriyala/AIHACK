// Every tool on AksharaTantra for the home page explorer: the page list in
// lib/site-content.ts, plus an icon (a yuktai icon name), tags and a colour.
// Add a page to site-content.ts and give it a line here.
import type { IconName } from "@yuktishaalaa/yuktai/icons";
import { PAGES } from "@/lib/site-content";

export type Tone = "indigo" | "saffron" | "teal" | "rose" | "sky" | "violet";
export type Tool = {
  href: string;
  title: string;
  group: string;
  tagline: string;
  summary: string;
  icon: IconName;
  tags: string[];
  tone: Tone;
  badge?: string;
  inMenu: boolean;
};

const EXTRA: Record<string, { icon: IconName; tags: string[]; tone: Tone; badge?: string }> = {
  "/staffdirectory":    { icon: "grid", tags: ["plain English", "voice", "WebMCP", "Rust"], tone: "indigo", badge: "yuktai 6" },
  "/about":             { icon: "info", tags: ["toolkit", "icons", "agents"], tone: "indigo" },
  "/yuktai":            { icon: "book", tags: ["18 guides", "live demos", "copy the code"], tone: "indigo", badge: "new" },
  "/test-your-website": { icon: "factCheck", tags: ["59 checks", "WCAG", "PDF report"], tone: "teal", badge: "new" },
  "/aksharadrishti":    { icon: "imageSearch", tags: ["34+ languages", "mixed scripts"], tone: "saffron" },
  "/OCR":               { icon: "documentScanner", tags: ["34+ languages", "offline", "PDF"], tone: "saffron" },
  "/ocreng":            { icon: "pen", tags: ["handwriting", "TrOCR", "Indic"], tone: "saffron" },
  "/upload":            { icon: "file", tags: ["any size", "scanned OCR", "Q&A"], tone: "saffron", badge: "updated" },
  "/voice":             { icon: "speaker", tags: ["30+ voices", "download"], tone: "rose" },
  "/Sanskrit":          { icon: "book", tags: ["transliteration", "audio"], tone: "rose" },
  "/vedha":             { icon: "temple", tags: ["swaras", "HTML book"], tone: "rose" },
  "/kosha":             { icon: "globe", tags: ["dictionary", "offline"], tone: "rose" },
  "/posters":           { icon: "palette", tags: ["40+ languages", "QR", "print"], tone: "violet" },
  "/badge":             { icon: "trophy", tags: ["templates", "bulk", "PDF"], tone: "violet" },
  "/ebook":             { icon: "reading", tags: ["EPUB", "cover"], tone: "violet" },
  "/calendarpage":      { icon: "calendar", tags: ["tithi", "nakshatra", "offline"], tone: "violet" },
  "/Media":             { icon: "movie", tags: ["walkthrough"], tone: "violet" },
  "/rupantarcode":      { icon: "code", tags: ["Java", "C#", "SQL → Python"], tone: "sky" },
  "/smsparser":         { icon: "wallet", tags: ["bank SMS", "CSV"], tone: "sky" },
  "/codeagent":         { icon: "bugReport", tags: [".NET", "local rules"], tone: "sky" },
  "/kyc":               { icon: "shieldCheck", tags: ["on device"], tone: "sky" },
  "/chess":             { icon: "target", tags: ["game"], tone: "sky" },
  "/ipl":               { icon: "trophy", tags: ["game", "canvas"], tone: "sky" },
  "/onecrdb":           { icon: "storage", tags: ["saved OCR"], tone: "sky" },
  "/Ocrwork":           { icon: "documentScanner", tags: ["PDF in, PDF out", "32+ languages", "editor"], tone: "saffron", badge: "new" },
  "/user":              { icon: "users", tags: ["demo"], tone: "sky" },
};

export const GROUP_ORDER = ["Yuktai", "Web Testing", "OCR", "Language AI", "Create", "More"] as const;

export const TOOLS: Tool[] = PAGES.filter((p) => p.href !== "/").map((p) => {
  const x = EXTRA[p.href] ?? { icon: "spark" as IconName, tags: [], tone: "sky" as Tone };
  return {
    href: p.href, title: p.title, group: p.group, tagline: p.tagline, summary: p.summary,
    icon: x.icon, tags: x.tags, tone: x.tone, badge: x.badge, inMenu: p.listed,
  };
});

export const MENU_TOOLS = TOOLS.filter((t) => t.inMenu);
