// "Powered by YuktAI 6": every part of the framework, where to try it on this
// site, and its guide on the YuktAI docs site. Server-safe.
import Link from "next/link";
import type { IconName } from "@yuktishaalaa/yuktai/icons";
import { ExternalIcon } from "@yuktishaalaa/yuktai/icons";
import YIcon from "./YIcon";

const DOCS = "https://sandeep-miriyala.github.io/yuktai";

type Feature = { icon: IconName; name: string; text: string; here: string; hereHref?: string; docs: string };

export const FEATURES: Feature[] = [
  { icon: "accessibility", name: "YuktAI Assistant", text: "Accessibility, colours, smart dark mode, read aloud and Ask this page, in one panel.", here: "♿ button, bottom left", docs: "/assistant/" },
  { icon: "shieldCheck", name: "WCAG 2.2 accessibility", text: "Safe ARIA fixes, contrast checks, focus rings, reduced motion and a fixed / please-check report.", here: "♿ → Accessibility tab", docs: "/accessibility/" },
  { icon: "chat", name: "Ask this page", text: "Answers from the page itself, with the source highlighted. Rust search, nothing sent anywhere.", here: "Chat and Voice modes", hereHref: "/?style=chat", docs: "/ask/" },
  { icon: "grid", name: "Agentic data grid", text: "Search, sort, pages, CSV and themes over lakhs of rows, with the engine and time shown.", here: "Agentic Grid", hereHref: "/staffdirectory", docs: "/grid/" },
  { icon: "robot", name: "Grid agents and WebMCP", text: "Ask the data in plain words, multi-step tasks, custom rules, tools for browser agents.", here: "Ask the data", hereHref: "/staffdirectory", docs: "/agents/" },
  { icon: "tools", name: "Page tools", text: "Copilot, a QA report with 15 WCAG checks, form and design review, voice commands.", here: "✨ button, bottom left", docs: "/page-tools/" },
  { icon: "speed", name: "Rust engines", text: "Grid search and page search in Rust compiled to WebAssembly, with a TypeScript twin.", here: "Grid engine switch", hereHref: "/staffdirectory", docs: "/rust/" },
  { icon: "layout", name: "yuktai UI", text: "Buttons, cards, dialogs, selects and forms with Material-style props, themed by CSS tokens.", here: "Every page of this site", docs: "/nextjs/" },
  { icon: "star", name: "Icons", text: "One stroke style for the whole site, for React and plain HTML, at any size and colour.", here: "Icon wall below", hereHref: "#icons", docs: "/icons/" },
  { icon: "globe", name: "Site languages and motion", text: "Menus in English and 6 Indian languages; animations Off, Calm or Lively. Saved on the device.", here: "🌐 in the menu", docs: "/" },
  { icon: "mic", name: "Voice", text: "Ask by speaking and hear the answer, with the browser's own speech and voices.", here: "Voice mode", hereHref: "/?style=voice", docs: "/page-tools/" },
  { icon: "hub", name: "Python, PHP, jQuery, Rust", text: "The same widget for Django, Flask, FastAPI, Laravel, WordPress, jQuery and crates.io.", here: "Developers", docs: "/python/" },
];

export default function YuktaiFeatures() {
  return (
    <ul className="lp-feats">
      {FEATURES.map((f) => (
        <li key={f.name} className="lp-feat">
          <span className="lp-feat__icon"><YIcon name={f.icon} size={24} /></span>
          <h3 className="lp-feat__name">{f.name}</h3>
          <p className="lp-feat__text">{f.text}</p>
          <p className="lp-feat__links">
            {f.hereHref ? <Link href={f.hereHref}>Here: {f.here}</Link> : <span>Here: {f.here}</span>}
            <a href={`${DOCS}${f.docs}`} target="_blank" rel="noreferrer" aria-label={`${f.name} guide (YuktAI docs, new tab)`}>
              Guide <ExternalIcon size={14} aria-hidden="true" />
            </a>
          </p>
        </li>
      ))}
    </ul>
  );
}
