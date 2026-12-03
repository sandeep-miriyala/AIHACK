// ─────────────────────────────────────────────────────────────────────────────
// PageIntro — shown while a tool page waits for JavaScript (`mounted`).
//
// The page's heading, description and steps are already in the server HTML,
// in the shared header (components/ModuleFrame.tsx), so this only says the tool
// is loading and links back. Text comes from lib/site-content.ts.
// ─────────────────────────────────────────────────────────────────────────────
import Link from "next/link";
import { SITE, findPage } from "@/lib/site-content";

export default function PageIntro({ href }: { href: string }) {
  const page = findPage(href);
  if (!page) return null;
  return (
    <div className="page-intro" aria-busy="true">
      <p role="status">Loading {page.title}…</p>
      <p>
        <Link href="/">All {SITE.name} tools</Link> · <a href="/llms.txt">llms.txt</a>
      </p>
    </div>
  );
}
