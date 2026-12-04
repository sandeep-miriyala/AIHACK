"use client";
// "Our own packages": every YuktAI package, where it lives, how to install it,
// and its latest version, read live from the registry (npm, PyPI, crates.io,
// Packagist, GitHub releases) with TanStack Query. If a registry can't be
// reached, the version this site was built with is shown instead.
// Styles: Styles/globals.css "LANDING: PACKAGES" (classes lp-pkg*).
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { IconName } from "@yuktishaalaa/yuktai/icons";
import { CheckIcon, CopyIcon, ExternalIcon } from "@yuktishaalaa/yuktai/icons";
import { VERSIONS } from "@/src/yuktai-docs/data/site";
import YIcon from "./YIcon";

type Pkg = {
  name: string;
  registry: "npm" | "PyPI" | "crates.io" | "Composer" | "Windows / Mac / Linux";
  what: string;
  install: string;
  href: string;
  icon: IconName;
  fallback: string;
  /** read the latest version, or null */
  latest: () => Promise<string | null>;
};

const json = async (url: string) => {
  const r = await fetch(url, { headers: { Accept: "application/json" } });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.json();
};
const npm = (name: string) => () => json(`https://registry.npmjs.org/${name}/latest`).then((j) => j.version ?? null);

const PACKAGES: Pkg[] = [
  {
    name: "@yuktishaalaa/yuktai", registry: "npm", icon: "layout", fallback: VERSIONS.yuktai,
    what: "UI components, 163 icons, the agentic data grid, accessibility engine and page tools for React, Next.js and plain HTML.",
    install: "npm i @yuktishaalaa/yuktai", href: "https://www.npmjs.com/package/@yuktishaalaa/yuktai", latest: npm("@yuktishaalaa/yuktai"),
  },
  {
    name: "@yuktishaalaa/assistant", registry: "npm", icon: "accessibility", fallback: VERSIONS.assistant,
    what: "The YuktAI Assistant: colours, dark mode, text size, read aloud, a WCAG report and Ask this page, in one panel.",
    install: "npm i @yuktishaalaa/assistant", href: "https://www.npmjs.com/package/@yuktishaalaa/assistant", latest: npm("@yuktishaalaa/assistant"),
  },
  {
    name: "@yuktishaalaa/ask-page", registry: "npm", icon: "chat", fallback: VERSIONS.askPage,
    what: "Answers from the page itself, with the source highlighted. Rust/WebAssembly search, nothing sent anywhere.",
    install: "npm i @yuktishaalaa/ask-page", href: "https://www.npmjs.com/package/@yuktishaalaa/ask-page", latest: npm("@yuktishaalaa/ask-page"),
  },
  {
    name: "yuktai", registry: "PyPI", icon: "hub", fallback: VERSIONS.python,
    what: "The widget, page tools and data grid for Django, Flask and FastAPI pages, in one line.",
    install: "pip install yuktai", href: "https://pypi.org/project/yuktai/",
    latest: () => json("https://pypi.org/pypi/yuktai/json").then((j) => j.info?.version ?? null),
  },
  {
    name: "yuktai[setu]", registry: "PyPI", icon: "globe", fallback: VERSIONS.python,
    what: "Setu (సేతు) for Streamlit: accessibility, read aloud and 23 languages, and publish the app offline with no server.",
    install: 'pip install "yuktai[setu]"', href: "https://pypi.org/project/yuktai/",
    latest: () => json("https://pypi.org/pypi/yuktai/json").then((j) => j.info?.version ?? null),
  },
  {
    name: "yuktai", registry: "crates.io", icon: "speed", fallback: VERSIONS.rust,
    what: "The Rust engines behind the grid and page search, for your own Rust or WebAssembly projects.",
    install: "cargo add yuktai", href: "https://crates.io/crates/yuktai",
    latest: () => json("https://crates.io/api/v1/crates/yuktai").then((j) => j.crate?.max_stable_version ?? j.crate?.max_version ?? null),
  },
  {
    name: "yuktishaalaa/yuktai", registry: "Composer", icon: "code", fallback: "1.x",
    what: "The same widget for plain PHP, Laravel and WordPress.",
    install: "composer require yuktishaalaa/yuktai", href: "https://packagist.org/packages/yuktishaalaa/yuktai",
    latest: () =>
      json("https://repo.packagist.org/p2/yuktishaalaa/yuktai.json").then((j) => {
        const v = j.packages?.["yuktishaalaa/yuktai"]?.[0]?.version;
        return v ? String(v).replace(/^v/, "") : null;
      }),
  },
  {
    name: "yuktai.exe", registry: "Windows / Mac / Linux", icon: "computer", fallback: "1.1.0",
    what: "One file that gives AI agents three YuktAI tools over MCP. Double-click to install on Windows.",
    install: "Download from GitHub releases", href: "https://github.com/sandeep-miriyala/yuktai/releases/latest",
    latest: () =>
      json("https://api.github.com/repos/sandeep-miriyala/yuktai/releases?per_page=20").then((list: { tag_name: string }[]) => {
        const t = list.find((r) => r.tag_name?.startsWith("exe-v"))?.tag_name;
        return t ? t.replace(/^exe-v/, "") : null;
      }),
  },
];

function Version({ p }: { p: Pkg }) {
  const { data, isPending } = useQuery({
    queryKey: ["latest-version", p.registry, p.name],
    queryFn: p.latest,
    staleTime: 60 * 60_000, // an hour: versions don't change often
    retry: 0,
  });
  const live = typeof data === "string" && data.length > 0;
  return (
    <span className={`lp-pkg__ver${live ? " is-live" : ""}`} title={live ? `Latest on ${p.registry}` : "Version this site was built with"}>
      v{live ? data : p.fallback}
      {live ? <span className="lp-pkg__live">live</span> : isPending ? <span className="lp-pkg__live is-wait">…</span> : null}
    </span>
  );
}

function CopyInstall({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
      setTimeout(() => setDone(false), 1600);
    } catch {
      /* clipboard blocked: the command is still visible to select */
    }
  };
  return (
    <button type="button" className="lp-pkg__copy" onClick={copy} aria-label={done ? "Copied" : `Copy: ${text}`}>
      {done ? <CheckIcon size={16} aria-hidden="true" /> : <CopyIcon size={16} aria-hidden="true" />}
      <span>{done ? "Copied" : "Copy"}</span>
    </button>
  );
}

export default function OwnPackages() {
  return (
    <ul className="lp-pkgs">
      {PACKAGES.map((p) => {
        const isCmd = !p.install.startsWith("Download");
        return (
          <li key={`${p.registry}-${p.name}`} className="lp-pkg">
            <div className="lp-pkg__top">
              <span className="lp-pkg__icon"><YIcon name={p.icon} size={22} /></span>
              <span className="lp-pkg__reg">{p.registry}</span>
              <Version p={p} />
            </div>
            <h3 className="lp-pkg__name">{p.name}</h3>
            <p className="lp-pkg__what">{p.what}</p>
            {isCmd ? (
              <div className="lp-pkg__cmd">
                <code>{p.install}</code>
                <CopyInstall text={p.install} />
              </div>
            ) : null}
            <a href={p.href} target="_blank" rel="noreferrer" className="lp-pkg__link">
              <ExternalIcon size={16} aria-hidden="true" /> {isCmd ? `Open on ${p.registry}` : p.install}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
