"use client";

// ─────────────────────────────────────────────────────────────────────────────
// Home — AksharaTantra
// Three styles, picked in the menu (lib/home/mode.ts): Chat (one question box,
// the default), Voice (ask by speaking) and Classic (the hero below). The
// sections under them are the same in all three, so search engines see them.
//   • What the project stands for (preserve · include · private)
//   • Find a tool: every tool, on TanStack Table (components/home/ToolExplorer)
//   • Powered by YuktAI 6: every part of the framework, and every icon
//   • How it works, what it is built with, and why TanStack (Query, Table, Virtual)
// Styles: Styles/globals.css section "LANDING" (classes lp-*), theme tokens only,
// so light and dark both work.
// ─────────────────────────────────────────────────────────────────────────────

import Link from "next/link";
import Navbar from "@/components/Navbar";
import { homeJsonLd, jsonLdScript } from "@/lib/json-ld";
import { Reveal } from "@yuktishaalaa/yuktai/experience";
import { ArrowRightIcon, ExternalIcon } from "@yuktishaalaa/yuktai/icons";
import type { IconName } from "@yuktishaalaa/yuktai/icons";
import { useHomeMode } from "@/lib/home/mode";
import { TOOLS } from "@/lib/home/tools";
import AskChat from "@/components/home/AskChat";
import AskVoice from "@/components/home/AskVoice";
import ToolExplorer from "@/components/home/ToolExplorer";
import YuktaiFeatures from "@/components/home/YuktaiFeatures";
import IconWall from "@/components/home/IconWall";
import GuidesGrid from "@/components/home/GuidesGrid";
import NumbersBand, { type Stat } from "@/components/home/NumbersBand";
import OwnPackages from "@/components/home/OwnPackages";
import YIcon from "@/components/home/YIcon";

const LINKS = {
  docs: "https://sandeep-miriyala.github.io/yuktai/",
  yuktai: "https://github.com/sandeep-miriyala/yuktai",
  npm: "https://www.npmjs.com/package/@yuktishaalaa/yuktai",
  xerj: "https://hub.xerj.org/contributors/sandeepmiriyala03",
  badge: "/api/xerj-badge", // same-origin copy of the XERJ badge (the site's COEP header blocks other origins)
};

const PILLARS: { icon: IconName; title: string; text: string }[] = [
  { icon: "book", title: "Preserve", text: "Old books, palm-leaf manuscripts and handwritten letters become searchable, editable text before the paper is gone." },
  { icon: "accessibility", title: "Include", text: "Every tool works with a keyboard, a screen reader and your voice. Text is read aloud; menus come in 7 languages." },
  { icon: "lock", title: "Keep it private", text: "Photos, PDFs and questions stay on your device. No sign-up, no API keys, no upload to an AI service." },
];

const STEPS: { icon: IconName; title: string; text: string }[] = [
  { icon: "image", title: "A page", text: "Photo, scan, PDF or handwriting, in any of 34+ languages." },
  { icon: "documentScanner", title: "Read it", text: "Tesseract and TrOCR run in your browser (WebAssembly, ONNX)." },
  { icon: "text", title: "Clean text", text: "Unicode text you can edit, search, copy and save." },
  { icon: "speaker", title: "Use it", text: "Hear it, make a book or a poster, or ask questions of it." },
];

const STACK: { name: string; why: string }[] = [
  { name: "Next.js 16 + React 19", why: "pages, routing and the installable app (PWA)" },
  { name: "YuktAI 6", why: "UI components, icons, assistant, Ask page, data grid" },
  { name: "TanStack Query", why: "API data: cached, retried, shared between parts of a page" },
  { name: "TanStack Table", why: "the tool finder above: search, filters, sorting" },
  { name: "TanStack Virtual", why: "the icon wall: hundreds of icons scroll smoothly, only visible rows are drawn" },
  { name: "Rust → WebAssembly", why: "fast search in the grid and in Ask, on the device" },
  { name: "Tesseract.js, Transformers.js", why: "OCR and handwriting models in the browser" },
  { name: "Python FastAPI + Neon", why: "the one server part: 10 lakh employee rows for the grid demo" },
];

const MENU_COUNT = TOOLS.filter((t) => t.inMenu).length;

// The six things AksharaTantra does, as big tiles in the hero
const DOES: { icon: IconName; title: string; text: string; href?: string; mode?: "chat" }[] = [
  { icon: "documentScanner", title: "Read", text: "Photos, scans, PDFs and handwriting to text, 34+ languages", href: "/OCR" },
  { icon: "speaker", title: "Speak", text: "Any text read aloud in 30+ languages, download the audio", href: "/voice" },
  { icon: "chat", title: "Ask", text: "Questions answered from this site, by typing or by voice", mode: "chat" },
  { icon: "grid", title: "Analyse", text: "10 lakh rows asked in plain English, with Rust search", href: "/staffdirectory" },
  { icon: "palette", title: "Create", text: "Posters, certificates, e-books and a Panchanga calendar", href: "/posters" },
  { icon: "factCheck", title: "Test", text: "59 checks on any website: accessibility, links, speed", href: "/test-your-website" },
];

const STATS: Stat[] = [
  { value: 34, suffix: "+", label: "OCR languages", icon: "globe" },
  { value: TOOLS.length, label: "tools on this site", icon: "tools" },
  { value: 18, label: "YuktAI modules", icon: "book" },
  { value: 8, label: "own packages", icon: "layout" },
  { value: 163, label: "icons", icon: "star" },
  { value: 1000000, label: "rows in the grid demo", icon: "grid" },
  { value: 7, label: "menu languages", icon: "text" },
  { value: 0, label: "bytes uploaded to read a page", icon: "lock" },
];

// "Show me in 2 minutes": the five things to open, in order (interviews, demos)
const TOUR: { icon: IconName; title: string; text: string; href?: string; mode?: "chat" | "voice"; cta: string }[] = [
  { icon: "documentScanner", title: "Read a Telugu page", text: "Photo or scan in, editable text out, in 34+ languages. Nothing is uploaded.", href: "/OCR", cta: "Open Text Reader" },
  { icon: "mic", title: "Ask by voice", text: "Speak a question, hear the answer. Search runs in Rust in the browser, answers only from this site.", mode: "voice", cta: "Try Voice mode" },
  { icon: "grid", title: "Ask 10 lakh rows in plain English", text: "\"salary over 1 lakh in Pune\": the agentic grid turns it into filters, with WebMCP tools for AI agents.", href: "/staffdirectory", cta: "Open Agentic Grid" },
  { icon: "accessibility", title: "Make any page accessible", text: "The ♿ button: contrast, text size, dyslexia font, read aloud and a WCAG 2.2 report, on every page.", href: "/test-your-website", cta: "Test a website" },
  { icon: "book", title: "See the framework behind it", text: "18 YuktAI modules with live demos: Assistant, Ask page, grid agents, Rust engines, MiRa fonts, Shubhalekha.", href: "/yuktai", cta: "Open YuktAI Guides" },
];

export default function HomePage() {
  const { mode, setMode } = useHomeMode();
  const go = (m: "chat" | "voice") => { setMode(m); window.scrollTo({ top: 0 }); };
  return (
    <>
      <title>AksharaTantra · read, digitize and speak Indian languages</title>
      {/* Structured data for search engines and AI agents (lib/json-ld.ts) */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(homeJsonLd()) }} />
      <Navbar />

      <main className="lp">
        {/* ═══════════ CHAT / VOICE (the menu's Chat | Classic | Voice) ═══════════ */}
        {mode === "chat" && (
          <section className="lp-wrap at-ask-wrap" aria-label="Ask AksharaTantra">
            <AskChat />
          </section>
        )}
        {mode === "voice" && (
          <section className="lp-wrap at-ask-wrap" aria-label="Ask AksharaTantra by voice">
            <AskVoice />
          </section>
        )}

        {/* ═══════════ HERO (Classic) ═══════════ */}
        {mode === "classic" && (
          <section className="lp-hero">
            <div className="lp-wrap lp-hero__grid">
              <div>
                <p className="lp-pill"><span className="lp-pill__dot" aria-hidden="true" /> free · open source · runs in your browser</p>
                <h1 className="lp-h1">
                  Every Indian script, <span className="lp-h1__accent">readable</span> by people and machines.
                </h1>
                <p className="lp-lead">
                  AksharaTantra reads printed pages, palm-leaf manuscripts and handwriting in Telugu, Sanskrit, Hindi, Tamil
                  and 30 more languages, speaks them aloud and answers questions about them. Everything runs on your device,
                  built on <Link href="/yuktai">YuktAI</Link>, an open-source framework for accessible, agent-ready apps.
                </p>
                <div className="lp-actions">
                  <Link href="/OCR" className="lp-btn lp-btn--primary"><YIcon name="documentScanner" size={18} /> Read a page</Link>
                  <a href="#tour" className="lp-btn"><YIcon name="play" size={18} /> 2-minute tour</a>
                  <button type="button" className="lp-btn" onClick={() => go("voice")}><YIcon name="mic" size={18} /> Ask by voice</button>
                </div>
                <p className="lp-shown">Shown at Bhashini Hackathon 2026 · UN Open Source Week 2026</p>
              </div>

              {/* What it does: six big tiles */}
              <ul className="lp-does" aria-label="What AksharaTantra does">
                {DOES.map((d) => (
                  <li key={d.title}>
                    {d.href ? (
                      <Link href={d.href} className="lp-do">
                        <span className="lp-do__icon"><YIcon name={d.icon} size={26} /></span>
                        <span className="lp-do__title">{d.title}</span>
                        <span className="lp-do__text">{d.text}</span>
                      </Link>
                    ) : (
                      <button type="button" className="lp-do" onClick={() => go(d.mode!)}>
                        <span className="lp-do__icon"><YIcon name={d.icon} size={26} /></span>
                        <span className="lp-do__title">{d.title}</span>
                        <span className="lp-do__text">{d.text}</span>
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* ═══════════ NUMBERS ═══════════ */}
        <section className="lp-numbers-band" aria-labelledby="numbers-h">
          <div className="lp-wrap">
            <h2 id="numbers-h" className="sr-only">AksharaTantra in numbers</h2>
            <NumbersBand stats={STATS} />
          </div>
        </section>

        {/* ═══════════ OWN PACKAGES ═══════════ */}
        <section id="packages" className="lp-wrap lp-section" aria-labelledby="pkg-h">
          <p className="lp-label">our own packages</p>
          <h2 id="pkg-h" className="lp-h2">Everything here runs on YuktAI. You can install it too.</h2>
          <p className="lp-text">
            Eight packages, written and published by me: npm, PyPI, crates.io, Composer and a single-file app.
            Versions are read live from each registry.
          </p>
          <OwnPackages />
        </section>

        {/* ═══════════ 2-MINUTE TOUR ═══════════ */}
        <section id="tour" className="lp-wrap lp-section" aria-labelledby="tour-h">
          <p className="lp-label">the 2-minute tour</p>
          <h2 id="tour-h" className="lp-h2">Five things to open, in this order.</h2>
          <p className="lp-text">Each one is a real, working tool. Open it, try it, come back.</p>
          <ol className="lp-tour">
            {TOUR.map((s, i) => (
              <li key={s.title} className="lp-tour__item">
                <span className="lp-tour__n" aria-hidden="true">{i + 1}</span>
                <span className="lp-tour__icon"><YIcon name={s.icon} size={26} /></span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                {s.href ? (
                  <Link href={s.href} className="lp-tour__go"><ArrowRightIcon size={16} aria-hidden="true" /> {s.cta}</Link>
                ) : (
                  <button type="button" className="lp-tour__go" onClick={() => go(s.mode!)}><ArrowRightIcon size={16} aria-hidden="true" /> {s.cta}</button>
                )}
              </li>
            ))}
          </ol>
        </section>

        {/* ═══════════ WHAT IT STANDS FOR ═══════════ */}
        <Reveal>
          <section className="lp-wrap lp-section" aria-labelledby="why">
            <p className="lp-label">what AksharaTantra stands for</p>
            <h2 id="why" className="lp-h2">Indian languages deserve the same tools as English.</h2>
            <p className="lp-text">
              Most OCR, voice and AI tools work best in English and send your files to a server. AksharaTantra is a free set
              of small tools that put Indian languages first and keep your data with you.
            </p>
            <ul className="lp-pillars">
              {PILLARS.map((p) => (
                <li key={p.title} className="lp-pillar">
                  <span className="lp-pillar__icon"><YIcon name={p.icon} size={26} /></span>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </li>
              ))}
            </ul>
          </section>
        </Reveal>

        {/* ═══════════ FIND A TOOL (TanStack Table) ═══════════ */}
        <section id="tools" className="lp-wrap lp-section" aria-labelledby="find">
          <p className="lp-label">all tools</p>
          <h2 id="find" className="lp-h2">Find a tool and start.</h2>
          <p className="lp-text">Search, pick a section or sort. Every tool works on its own: no setup, no sign-in.</p>
          <ToolExplorer />
        </section>

        {/* ═══════════ HOW IT WORKS ═══════════ */}
        <Reveal>
          <section className="lp-wrap lp-section" aria-labelledby="how">
            <p className="lp-label">how it works</p>
            <h2 id="how" className="lp-h2">From a page to text you can use, without leaving your device.</h2>
            <ol className="lp-steps">
              {STEPS.map((s, i) => (
                <li key={s.title} className="lp-step">
                  <span className="lp-step__n">{String(i + 1).padStart(2, "0")}</span>
                  <span className="lp-step__icon"><YIcon name={s.icon} size={24} /></span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
          </section>
        </Reveal>

        {/* ═══════════ POWERED BY YUKTAI 6 ═══════════ */}
        <section className="lp-band" aria-labelledby="yuktai">
          <div className="lp-wrap lp-section">
            <p className="lp-label">powered by yuktai 6</p>
            <h2 id="yuktai" className="lp-h2">Every part of the YuktAI framework, working on this site.</h2>
            <p className="lp-text">
              YuktAI is the open-source framework behind AksharaTantra: accessible, agent-ready web apps in Indian languages.
              Each card says where to try it here and opens its guide, with a live demo, on this site.
            </p>
            <YuktaiFeatures />
            <h3 className="lp-h3">All 18 YuktAI guides, on this site</h3>
            <GuidesGrid />
            <div className="lp-actions">
              <Link href="/yuktai" className="lp-btn lp-btn--primary"><YIcon name="book" size={18} /> YuktAI Guides</Link>
              <Link href="/about" className="lp-btn"><YIcon name="info" size={18} /> About YuktAI</Link>
              <a href={LINKS.npm} target="_blank" rel="noreferrer" className="lp-btn"><ExternalIcon size={16} aria-hidden="true" /> npm</a>
            </div>
          </div>
        </section>

        <section id="icons" className="lp-wrap lp-section" aria-labelledby="icons-h">
          <p className="lp-label">yuktai icons</p>
          <h2 id="icons-h" className="lp-h2">One icon set for the whole site.</h2>
          <p className="lp-text">Every icon on AksharaTantra comes from yuktai. Search them, and click one to copy it for React.</p>
          <IconWall />
        </section>

        {/* ═══════════ BUILT WITH ═══════════ */}
        <Reveal>
          <section className="lp-wrap lp-section" aria-labelledby="stack">
            <p className="lp-label">built with</p>
            <h2 id="stack" className="lp-h2">Open tools, chosen for speed and privacy.</h2>
            <ul className="lp-stack">
              {STACK.map((s) => (
                <li key={s.name}><b>{s.name}</b><span>{s.why}</span></li>
              ))}
            </ul>
            <details className="lp-why">
              <summary>Why TanStack?</summary>
              <p>
                <b>TanStack Query</b> keeps data from our APIs in one cache: a page you saw opens again instantly, a failed
                request is retried once, and two parts of a page asking for the same data make one request. On the Agentic
                Grid it caches pages of employees and the department list.
              </p>
              <p>
                <b>TanStack Table</b> is headless: it does searching, filtering and sorting, and leaves the look to us. The tool
                finder above uses it, drawn as cards with yuktai icons, so it stays accessible and themed in light and dark.
              </p>
              <p>
                <b>TanStack Virtual</b> draws only the rows you can see. The icon wall below has every yuktai icon in one
                scroll box, and the page stays fast on a phone because the rest are not in the page until you scroll to them.
              </p>
              <p>All three are small, typed and headless, so they fit next to yuktai without adding a second design system.</p>
            </details>
          </section>
        </Reveal>

        {/* ═══════════ CLOSING ═══════════ */}
        <section className="lp-close">
          <div className="lp-wrap">
            <h2 className="lp-close__title">Open a tool and start. Nothing to install.</h2>
            <p className="lp-close__text">Free, no sign-up, works offline once loaded. Built in personal time by Sandeep Miriyala.</p>
            <div className="lp-actions lp-actions--center">
              <Link href="/OCR" className="lp-btn lp-btn--primary"><YIcon name="documentScanner" size={18} /> Read a page</Link>
              <Link href="/yuktai" className="lp-btn"><YIcon name="book" size={18} /> YuktAI Guides</Link>
              <a href={LINKS.yuktai} target="_blank" rel="noreferrer" className="lp-btn"><ExternalIcon size={16} aria-hidden="true" /> YuktAI on GitHub</a>
            </div>
            <a href={LINKS.xerj} target="_blank" rel="noreferrer" className="lp-xerj">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={LINKS.badge} alt="XERJ Corpus Hub contributor badge" height={28} />
            </a>
          </div>
        </section>
      </main>
    </>
  );
}
