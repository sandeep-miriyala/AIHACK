"use client";
// ─────────────────────────────────────────────────────────────────────────────
// ModuleFrame: the same frame around every tool page (like Ratnalabala's
// rb-container pages). layout.tsx wraps every route in it; it only acts on
// routes listed in lib/home/tools.ts, so the home page is untouched.
//
//   Home › Vision AI                                  (breadcrumb)
//   [icon]  Text Reader (OCR)                         (the page's one <h1>)
//           Text from any image                       (tagline)
//           What it does, in 1–3 sentences            (summary)
//           34+ languages · offline · PDF             (tags)
//           ▸ How to use                              (steps, folded)
//   ─────────────────────────────────────────────
//   the tool itself, same width and gutters on every page
//
// Titles, text and steps come from lib/site-content.ts; icon, tags and colour
// from lib/home/tools.ts. Pages must not add their own <h1>: their own big
// title is an <h2> (see AGENTS.md, "Module pages").
// Styles: Styles/globals.css section "MODULE FRAME" (classes at-module*).
// ─────────────────────────────────────────────────────────────────────────────
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUiText } from "@yuktishaalaa/yuktai/experience";
import { findPage } from "@/lib/site-content";
import { TOOLS } from "@/lib/home/tools";
import { GROUP_KEY, SITE_TEXT } from "@/lib/home/uiText";
import YIcon from "@/components/home/YIcon";

export default function ModuleFrame({ children }: { children: ReactNode }) {
  const path = usePathname() ?? "/";
  const { t, lang } = useUiText(SITE_TEXT);
  const tool = TOOLS.find((x) => x.href === path);
  const page = tool ? findPage(tool.href) : undefined;
  if (!tool || !page) return <>{children}</>;

  const group = GROUP_KEY[tool.group] ? t(GROUP_KEY[tool.group]) : tool.group;

  return (
    <div className={`at-module lp-tone--${tool.tone}`}>
      <header className="at-module__head">
        <nav aria-label="Breadcrumb" className="at-module__crumbs">
          <ol>
            <li><Link href="/">Home</Link></li>
            <li><Link href={`/?style=classic#tools`} lang={lang}>{group}</Link></li>
            <li aria-current="page">{tool.title}</li>
          </ol>
        </nav>
        <div className="at-module__title-row">
          <span className="at-module__icon"><YIcon name={tool.icon} size={28} /></span>
          <div className="at-module__titles">
            <h1 className="at-module__title">{tool.title}</h1>
            <p className="at-module__tagline">{tool.tagline}</p>
          </div>
          {tool.badge && <span className="at-module__badge">{tool.badge}</span>}
        </div>
        <p className="at-module__summary">{page.summary}</p>
        {tool.tags.length > 0 && (
          <ul className="at-module__tags" aria-label="Features">
            {tool.tags.map((x) => <li key={x}>{x}</li>)}
          </ul>
        )}
        {page.steps && page.steps.length > 0 && (
          <details className="at-module__how">
            <summary>How to use</summary>
            <ol>{page.steps.map((s) => <li key={s}>{s}</li>)}</ol>
          </details>
        )}
      </header>
      <div className="at-module__body">{children}</div>
    </div>
  );
}
