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
import YIcon from "@/components/home/YIcon";

const LINKS = {
  docs: "https://sandeep-miriyala.github.io/yuktai/",
  github: "https://github.com/sandeep-miriyala/AIHACK",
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
                  AksharaTantra turns printed pages, palm-leaf manuscripts and handwriting in Telugu, Sanskrit, Hindi, Tamil
                  and 30 more languages into text you can search, hear and share, right on your device.
                </p>
                <div className="lp-actions">
                  <Link href="/OCR" className="lp-btn lp-btn--primary">Read a page <ArrowRightIcon size={18} aria-hidden="true" /></Link>
                  <button type="button" className="lp-btn" onClick={() => go("chat")}>Ask in Chat</button>
                  <button type="button" className="lp-btn" onClick={() => go("voice")}>Ask by Voice</button>
                </div>
                <p className="lp-shown">Shown at Bhashini Hackathon 2026 · UN Open Source Week 2026</p>
              </div>

              {/* A page, read: the idea of the project in one picture */}
              <figure className="lp-demo" aria-label="Example: a Telugu line read from a scanned page">
                <div className="lp-demo__scan">
                  <span className="lp-demo__label"><YIcon name="image" size={16} /> scanned page</span>
                  <p className="lp-demo__ink" lang="te">శ్రీరామ రక్షా సర్వ జగద్రక్షా</p>
                  <span className="lp-demo__beam" aria-hidden="true" />
                </div>
                <div className="lp-demo__arrow" aria-hidden="true"><YIcon name="arrowDown" size={22} /></div>
                <div className="lp-demo__out">
                  <span className="lp-demo__label"><YIcon name="text" size={16} /> text · Telugu · 99%</span>
                  <p lang="te">శ్రీరామ రక్షా సర్వ జగద్రక్షా</p>
                  <div className="lp-demo__row">
                    <span><YIcon name="speaker" size={16} /> Listen</span>
                    <span><YIcon name="copy" size={16} /> Copy</span>
                    <span><YIcon name="book" size={16} /> E-book</span>
                  </div>
                </div>
                <figcaption>0 bytes uploaded · works offline</figcaption>
              </figure>
            </div>
          </section>
        )}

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
            <ul className="lp-numbers" aria-label="At a glance">
              <li><b>{TOOLS.length}</b><span>tools ({MENU_COUNT} in the menu)</span></li>
              <li><b>34+</b><span>OCR languages</span></li>
              <li><b>7</b><span>menu languages</span></li>
              <li><b>0</b><span>API keys or sign-ups</span></li>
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
              Each card says where to try it here, with its guide on the YuktAI docs site.
            </p>
            <YuktaiFeatures />
            <div className="lp-actions">
              <a href={LINKS.docs} target="_blank" rel="noreferrer" className="lp-btn lp-btn--primary">YuktAI docs <ExternalIcon size={16} aria-hidden="true" /></a>
              <Link href="/about" className="lp-btn">About yuktai, with live demos</Link>
              <a href={LINKS.npm} target="_blank" rel="noreferrer" className="lp-btn">npm <ExternalIcon size={16} aria-hidden="true" /></a>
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
            <p className="lp-close__text">Questions, bugs and ideas are welcome on GitHub. Built in personal time by Sandeep Miriyala.</p>
            <div className="lp-actions lp-actions--center">
              <Link href="/OCR" className="lp-btn lp-btn--primary">Read a page <ArrowRightIcon size={18} aria-hidden="true" /></Link>
              <a href={LINKS.github} target="_blank" rel="noreferrer" className="lp-btn">AksharaTantra on GitHub</a>
              <a href={LINKS.yuktai} target="_blank" rel="noreferrer" className="lp-btn">YuktAI on GitHub</a>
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
