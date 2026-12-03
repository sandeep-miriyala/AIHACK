"use client";
// Home page, Chat mode: one empty question box ("What do you want to do
// today?"), a microphone, example questions, and your chats on the side (this
// browser only). Answers: lib/home/askSite.ts. Styles: Styles/globals.css
// section "HOME: CHAT AND VOICE" (at-ask-*).
import { useCallback, useEffect, useRef, useState } from "react";
import { useUiText } from "@yuktishaalaa/yuktai/experience";
import { DeleteIcon, MicIcon, PlusIcon, SendIcon, StopIcon } from "@yuktishaalaa/yuktai/icons";
import { askSite, prepareAsk, STARTERS } from "@/lib/home/askSite";
import { loadChats, newId, saveChats, type Conversation, type Turn } from "@/lib/home/chats";
import { canListen, listen, type Listening } from "@/lib/home/speech";
import { SITE_TEXT, SPEECH_LANG } from "@/lib/home/uiText";
import AnswerCard from "./AnswerCard";

export default function AskChat() {
  const { t, lang } = useUiText(SITE_TEXT);
  const [chats, setChats] = useState<Conversation[]>([]);
  const [current, setCurrent] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceMsg, setVoiceMsg] = useState("");
  const [micOk, setMicOk] = useState(false);
  const mic = useRef<Listening | null>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  // Load saved chats and reopen the last one
  useEffect(() => {
    const list = loadChats();
    setChats(list);
    if (list.length) setCurrent([...list].sort((a, b) => b.at - a.at)[0].id);
    setMicOk(canListen());
  }, []);

  const chat = chats.find((c) => c.id === current) ?? null;
  const turns: Turn[] = chat?.turns ?? [];

  useEffect(() => {
    if (turns.length) endRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [turns.length]);

  const persist = (list: Conversation[]) => {
    setChats(list);
    saveChats(list);
  };

  const ask = useCallback(
    async (question: string) => {
      const text = question.trim();
      if (!text || busy) return;
      setBusy(true);
      setQ("");
      try {
        const reply = await askSite(text, lang);
        const turn: Turn = { q: text, reply, at: Date.now() };
        const exists = !!current && chats.some((c) => c.id === current);
        const id = exists ? current! : newId();
        const list = exists
          ? chats.map((c) => (c.id === id ? { ...c, at: turn.at, turns: [...c.turns, turn] } : c))
          : [{ id, title: text.slice(0, 60), at: turn.at, turns: [turn] }, ...chats];
        persist(list);
        setCurrent(id);
      } catch (err) {
        console.error("[ask] could not answer", err);
      } finally {
        setBusy(false);
        box.current?.focus();
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [busy, current, lang, chats]
  );

  const toggleMic = async () => {
    if (listening) {
      mic.current?.stop();
      return;
    }
    setVoiceMsg("");
    setListening(true);
    const l = listen(SPEECH_LANG[lang] ?? "en-IN", (partial) => setQ(partial));
    mic.current = l;
    const r = await l.result;
    setListening(false);
    mic.current = null;
    if ("text" in r) ask(r.text);
    else setVoiceMsg(t(r.error));
  };

  const newChat = () => {
    setCurrent(null);
    setQ("");
    box.current?.focus();
  };

  const remove = (id: string) => {
    persist(chats.filter((c) => c.id !== id));
    if (current === id) setCurrent(null);
  };

  const landing = turns.length === 0;

  return (
    <div className={`at-ask${landing ? " is-landing" : ""}`} lang={lang}>
      <div className="at-ask-main">
        {landing ? (
          <div className="at-ask-hello">
            <h1>{t("hello")}</h1>
            <p>{t("helloSub")}</p>
          </div>
        ) : (
          <div className="at-ask-log" aria-live="polite">
            {turns.map((turn) => (
              <div key={turn.at} className="at-ask-turn">
                <p className="at-ask-q">{turn.q}</p>
                <AnswerCard reply={turn.reply} t={t} />
              </div>
            ))}
            <div ref={endRef} />
          </div>
        )}

        <form
          className={`at-ask-form${landing ? " is-big" : ""}`}
          onSubmit={(e) => {
            e.preventDefault();
            ask(q);
          }}
        >
          <label htmlFor="at-ask-input" className="sr-only">{t("placeholder")}</label>
          <textarea
            id="at-ask-input"
            ref={box}
            rows={landing ? 2 : 1}
            value={q}
            maxLength={300}
            placeholder={t("placeholder")}
            onFocus={prepareAsk}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                ask(q);
              }
            }}
          />
          <div className="at-ask-tools">
            {micOk && (
              <button type="button" className={`at-ask-mic${listening ? " is-on" : ""}`} onClick={toggleMic} aria-pressed={listening} aria-label={listening ? t("stopListening") : t("speak")} title={listening ? t("stopListening") : t("speak")}>
                {listening ? <StopIcon size={20} aria-hidden="true" /> : <MicIcon size={20} aria-hidden="true" />}
              </button>
            )}
            <button type="submit" className="at-ask-send" disabled={busy || !q.trim()}>
              <SendIcon size={18} aria-hidden="true" /> {t("send")}
            </button>
          </div>
        </form>
        {voiceMsg && <p className="at-ask-voice-msg" role="status">{voiceMsg}</p>}

        {landing && (
          <ul className="at-ask-starters" aria-label="Examples">
            {STARTERS.map((s) => (
              <li key={s}>
                <button type="button" className="at-ask-starter" lang="en" onClick={() => ask(s)}>{s}</button>
              </li>
            ))}
          </ul>
        )}

        <details className="at-ask-limits">
          <summary>{t("limitsTitle")}</summary>
          <ul>
            <li>{t("limit1")}</li>
            <li>{t("limit2")}</li>
            <li>{t("limit3")}</li>
          </ul>
        </details>
      </div>

      <aside className="at-ask-side" aria-label={t("yourChats")}>
        <button type="button" className="at-ask-new" onClick={newChat}>
          <PlusIcon size={18} aria-hidden="true" /> {t("newChat")}
        </button>
        <h2 className="at-ask-side__title">{t("yourChats")}</h2>
        {chats.length === 0 ? (
          <p className="at-ask-side__empty">{t("noChats")}</p>
        ) : (
          <ul className="at-ask-list">
            {[...chats].sort((a, b) => b.at - a.at).map((c) => (
              <li key={c.id} className={c.id === current ? "is-on" : undefined}>
                <button type="button" className="at-ask-openchat" aria-current={c.id === current ? "true" : undefined} onClick={() => setCurrent(c.id)}>
                  <span className="at-ask-openchat__title">{c.title}</span>
                </button>
                <button type="button" className="at-ask-del" aria-label={`${t("deleteChat")}: ${c.title}`} title={t("deleteChat")} onClick={() => remove(c.id)}>
                  <DeleteIcon size={18} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
        {chats.length > 0 && (
          <button type="button" className="at-ask-clear" onClick={() => { persist([]); setCurrent(null); }}>{t("clearAll")}</button>
        )}
        <p className="at-ask-side__foot">{t("savedHere")}</p>
      </aside>
    </div>
  );
}
