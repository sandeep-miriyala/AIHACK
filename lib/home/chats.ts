// Chat-mode conversations, kept only in this browser (localStorage), never sent
// anywhere. Without storage (private window) the chat still works, it just
// doesn't remember.
import type { Reply } from "./askSite";

export type Turn = { q: string; reply: Reply; at: number };
export type Conversation = { id: string; title: string; at: number; turns: Turn[] };

const KEY = "at-ask-chats-v1";

export function loadChats(): Conversation[] {
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? (JSON.parse(raw) as Conversation[]) : [];
    return Array.isArray(list) ? list.filter((c) => c && typeof c.id === "string" && Array.isArray(c.turns)) : [];
  } catch {
    return [];
  }
}

export function saveChats(chats: Conversation[]): boolean {
  const kept = [...chats].sort((a, b) => b.at - a.at).slice(0, 30).map((c) => ({ ...c, turns: c.turns.slice(-40) }));
  try {
    if (kept.length) localStorage.setItem(KEY, JSON.stringify(kept));
    else localStorage.removeItem(KEY);
    return true;
  } catch {
    return false;
  }
}

export const newId = (): string => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
