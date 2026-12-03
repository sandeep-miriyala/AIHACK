"use client";
// Home page style: "chat" (one question box), "voice" (ask by speaking, hear the
// answer) or "classic" (the usual home page). The visitor picks it in the menu;
// it is kept in this browser only. ?style=chat|voice|classic in the address picks
// one for a shared link.
import { useCallback, useSyncExternalStore } from "react";

export type HomeMode = "chat" | "classic" | "voice";
export const HOME_MODES: HomeMode[] = ["chat", "classic", "voice"];
export const DEFAULT_MODE: HomeMode = "chat";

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
