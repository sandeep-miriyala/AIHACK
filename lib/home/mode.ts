"use client";
// Home page style: "classic" (the usual home page, the default), "chat" (one
// question box) or "voice" (ask by speaking, hear the answer). The visitor picks it in the menu;
// it is kept in this browser only. ?style=chat|voice|classic in the address picks
// one for a shared link.
import { useCallback, useSyncExternalStore } from "react";

export type HomeMode = "chat" | "classic" | "voice";
export const HOME_MODES: HomeMode[] = ["chat", "classic", "voice"];
// Standard browsing first; Chat and Voice are one click away in the menu
export const DEFAULT_MODE: HomeMode = "classic";

const KEY = "at-home-style";
const listeners = new Set<() => void>();
const isMode = (v: unknown): v is HomeMode => v === "chat" || v === "classic" || v === "voice";

function read(): HomeMode {
  try {
    const u = new URLSearchParams(window.location.search).get("style");
    if (isMode(u)) return u;
    const s = localStorage.getItem(KEY);
    if (isMode(s)) return s;
  } catch {
    /* storage blocked (private window): the default */
  }
  return DEFAULT_MODE;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useHomeMode() {
  const mode = useSyncExternalStore(subscribe, read, () => DEFAULT_MODE);
  const setMode = useCallback((next: HomeMode) => {
    try {
      localStorage.setItem(KEY, next);
      const url = new URL(window.location.href);
      if (url.searchParams.has("style")) {
        url.searchParams.delete("style");
        window.history.replaceState(null, "", url);
      }
    } catch {
      /* not remembered, but this page still changes */
    }
    listeners.forEach((l) => l());
  }, []);
  return { mode, setMode };
}
