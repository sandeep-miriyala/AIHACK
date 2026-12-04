"use client";
// ─────────────────────────────────────────────────────────────────────────────
// ModuleFrame: the same frame around every tool page (like Ratnalabala's
// rb-container pages). layout.tsx wraps every route in it; it only acts on
// routes listed in lib/home/tools.ts, so the home page is untouched.
//
//   Home › OCR                                  (breadcrumb)
//   [icon]  Text Reader (OCR)                         (the page's one <h1>)
//           Text from any image                       (tagline)
//           What it does, in 1–3 sentences            (summary)
//           34+ languages · offline · PDF             (tags)
//           ▸ How to use                              (steps, folded)
//           ▸ Watch a short demo                      (only if public/videos has one)
//           ▸ Tech behind this page                   (lib/home/techStack.ts)
//   ─────────────────────────────────────────────
//   the tool itself, same width and gutters on every page
//
// Titles, text and steps come from lib/site-content.ts; icon, tags and colour
// from lib/home/tools.ts. Pages must not add their own <h1>: their own big
// title is an <h2> (see AGENTS.md, "Module pages").
// Styles: Styles/globals.css section "MODULE FRAME" (classes at-module*).
// ─────────────────────────────────────────────────────────────────────────────
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUiText } from "@yuktishaalaa/yuktai/experience";
import { findPage } from "@/lib/site-content";
import { TOOLS } from "@/lib/home/tools";
import { GROUP_KEY, SITE_TEXT } from "@/lib/home/uiText";
import YIcon from "@/components/home/YIcon";
import { PAGE_TECH, RUNS_LABEL, SHARED_TECH, videoSlug } from "@/lib/home/techStack";

// Demo videos (made by webreel, see webreel.config.json): public/videos/manifest.json lists
// the ones that exist, so pages without a video make no extra request that fails.
type VideoInfo = { file: string; poster?: string };
let manifestPromise: Promise<Record<string, VideoInfo>> | null = null;
function loadManifest() {
  manifestPromise ??= fetch("/videos/manifest.json", { cache: "force-cache" })
    .then((r) => (r.ok ? r.json() : { videos: {} }))
    .then((j: { videos?: Record<string, VideoInfo> }) => j.videos ?? {})
    .catch(() => ({}));
  return manifestPromise;
}

function useDemoVideo(href: string | undefined) {
  const [video, setVideo] = useState<VideoInfo | null>(null);
  useEffect(() => {
    if (!href) return;
    let alive = true;
    loadManifest().then((m) => alive && setVideo(m[videoSlug(href)] ?? null));
    return () => {
      alive = false;
    };
  }, [href]);
  return video;
}

export default function ModuleFrame({ children }: { children: ReactNode }) {
  const path = usePathname() ?? "/";
  const { t, lang } = useUiText(SITE_TEXT);
  const tool = TOOLS.find((x) => x.href === path);
  const page = tool ? findPage(tool.href) : undefined;
  const video = useDemoVideo(tool?.href);
  // ?tour=1 opens "How to use" and "Tech behind this page" (used by the demo videos, and handy to share)
  const [tour, setTour] = useState(false);
  useEffect(() => {
    setTour(new URLSearchParams(window.location.search).get("tour") === "1");
  }, [path]);
  if (!tool || !page) return <>{children}</>;
  const tech = PAGE_TECH[tool.href];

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
          <details className="at-module__how" open={tour || undefined}>
            <summary>How to use</summary>
            <ol>{page.steps.map((s) => <li key={s}>{s}</li>)}</ol>
          </details>
        )}
        {video && (
          <details className="at-module__how at-module__demo">
            <summary>▶ Watch a short demo</summary>
            <video
              src={video.file}
              poster={video.poster}
              controls
              muted
              playsInline
              preload="none"
              aria-describedby="at-demo-note"
            />
            <p id="at-demo-note" className="at-module__note">
              A silent screen recording of this page. It shows the steps under &quot;How to use&quot;.
            </p>
          </details>
        )}
        {tech && (
          <details className="at-module__how at-module__tech" open={tour || undefined}>
            <summary>Tech behind this page</summary>
            <p className={`at-module__runs at-module__runs--${tech.runs.replace("+", "-")}`}>{RUNS_LABEL[tech.runs]}</p>
            <ul>
              {tech.items.map((x) => (
                <li key={x.name}>
                  <strong>{x.name}</strong>: {x.role}
                </li>
              ))}
            </ul>
            <p className="at-module__note">
              Every page also uses {SHARED_TECH.map((x) => x.name).join(", ")}.
            </p>
          </details>
        )}
      </header>
      <div className="at-module__body">{children}</div>
    </div>
  );
}
