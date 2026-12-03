"use client";

import { useEffect, useRef } from "react";
import { setupPage, startDocs } from "@/src/yuktai-docs/lib/docs/runtime";
import setupData from "@/src/yuktai-docs/lib/docs/data";

// Each guide's live demo, bundled by Next.js (src/lib/docs/pages/<name>.ts).
const DEMOS: Record<string, () => Promise<{ default: () => void }>> = {
  accessibility: () => import("@/src/yuktai-docs/lib/docs/pages/accessibility"),
  grid: () => import("@/src/yuktai-docs/lib/docs/pages/grid"),
  agents: () => import("@/src/yuktai-docs/lib/docs/pages/agents"),
  ask: () => import("@/src/yuktai-docs/lib/docs/pages/ask"),
  "page-tools": () => import("@/src/yuktai-docs/lib/docs/pages/page-tools"),
  nextjs: () => import("@/src/yuktai-docs/lib/docs/pages/nextjs"),
  jquery: () => import("@/src/yuktai-docs/lib/docs/pages/jquery"),
  icons: () => import("@/src/yuktai-docs/lib/docs/pages/icons"),
  playground: () => import("@/src/yuktai-docs/lib/docs/pages/playground"),
  rust: () => import("@/src/yuktai-docs/lib/docs/pages/rust"),
};

export default function GuideDemo({ page }: { page: string }) {
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return; // once per visit (React runs effects twice in development)
    done.current = true;
    if (!window.DocsData) setupData();
    startDocs().then(async () => {
      setupPage();
      const load = DEMOS[page];
      if (load) (await load()).default();
    });
  }, [page]);
  return null;
}
