"use client";
// Home page, Voice mode: tap the big microphone, ask, and hear the answer.
// Recognition and voices are the browser's own (lib/home/speech.ts); the
// answer is the same as Chat mode (lib/home/askSite.ts), read aloud in the
// chosen language when the browser can translate it, otherwise in English.
import { useEffect, useRef, useState } from "react";
import { UI_LANGUAGES, useUiText } from "@yuktishaalaa/yuktai/experience";
import { KeyboardIcon, MicIcon, RepeatIcon, StopIcon } from "@yuktishaalaa/yuktai/icons";
import { askSite, fromEnglish, prepareAsk, replyText, type Reply } from "@/lib/home/askSite";
import { useHomeMode } from "@/lib/home/mode";
import { canListen, canSpeak, listen, speak, stopSpeaking, type Listening } from "@/lib/home/speech";
import { SITE_TEXT, SPEECH_LANG } from "@/lib/home/uiText";
import AnswerCard from "./AnswerCard";

type State = "idle" | "listening" | "thinking" | "speaking";

export default function AskVoice() {
  const { t, lang } = useUiText(SITE_TEXT);
  const { setMode } = useHomeMode();
  const [voiceLang, setVoiceLang] = useState<string>(lang);
  const [state, setState] = useState<State>("idle");
  const [heard, setHeard] = useState("");
  const [reply, setReply] = useState<Reply | null>(null);
  const [spoken, setSpoken] = useState("");
  const [msg, setMsg] = useState("");
  const [supported, setSupported] = useState(true);
  const rec = useRef<Listening | null>(null);

  useEffect(() => {
    setSupported(canListen());
    prepareAsk();
    return () => {
      rec.current?.stop();
      stopSpeaking();
    };
  }, []);
  // follow the site language until the visitor picks another one here
  useEffect(() => setVoiceLang(lang), [lang]);

  const say = async (text: string) => {
    if (!canSpeak()) return;
    setState("speaking");
    await speak(text, SPEECH_LANG[voiceLang] ?? "en-IN");
    setState("idle");
  };

  const start = async () => {
    if (state === "listening") {
      rec.current?.stop();
      return;
    }
    if (state === "speaking") stopSpeaking();
    setMsg("");
    setHeard("");
    setState("listening");
    const l = listen(SPEECH_LANG[voiceLang] ?? "en-IN", setHeard);
    rec.current = l;
    const r = await l.result;
    rec.current = null;
    if (!("text" in r)) {
      setState("idle");
      setMsg(t(r.error));
      return;
    }
    setHeard(r.text);
    setState("thinking");
    try {
      const answer = await askSite(r.text, voiceLang);
      setReply(answer);
      const words = await fromEnglish(replyText(answer), voiceLang);
      setSpoken(words);
      await say(words);
    } catch (err) {
      console.error("[voice] could not answer", err);
      setState("idle");
    }
  };

  const label = state === "listening" ? t("listening") : state === "thinking" ? t("thinking") : state === "speaking" ? t("speaking") : t("tapToTalk");

  return (
    <div className="at-voice" lang={lang}>
      <div className="at-ask-hello">
        <h1>{t("hello")}</h1>
        <p>{t("helloSub")}</p>
      </div>

      {!supported ? (
        <p className="at-ask-voice-msg" role="status">{t("noMic")}</p>
      ) : (
        <>
          <button
            type="button"
            className={`at-voice-mic is-${state}`}
            onClick={start}
            aria-pressed={state === "listening"}
            aria-label={state === "listening" ? t("stopListening") : t("speak")}
          >
            {state === "listening" ? <StopIcon size={44} aria-hidden="true" /> : <MicIcon size={44} aria-hidden="true" />}
          </button>
          <p className="at-voice-state" role="status" aria-live="polite">{label}</p>
        </>
      )}

      <div className="at-voice-controls">
        <label className="at-voice-lang">
          <span>{t("voiceLang")}</span>
          <select value={voiceLang} onChange={(e) => setVoiceLang(e.target.value)}>
            {UI_LANGUAGES.map((l) => <option key={l.code} value={l.code} lang={l.code}>{l.name}</option>)}
          </select>
        </label>
        {state === "speaking" && (
          <button type="button" className="at-voice-btn" onClick={() => { stopSpeaking(); setState("idle"); }}>
            <StopIcon size={18} aria-hidden="true" /> {t("stopSpeaking")}
          </button>
        )}
        {state === "idle" && spoken && (
          <button type="button" className="at-voice-btn" onClick={() => say(spoken)}>
            <RepeatIcon size={18} aria-hidden="true" /> {t("speakAgain")}
          </button>
        )}
        <button type="button" className="at-voice-btn" onClick={() => { stopSpeaking(); setMode("chat"); }}>
          <KeyboardIcon size={18} aria-hidden="true" /> {t("typeInstead")}
        </button>
      </div>

      {msg && <p className="at-ask-voice-msg" role="status">{msg}</p>}

      {heard && (
        <p className="at-ask-q at-voice-heard">
          <span className="at-voice-heard__label">{t("youSaid")}:</span> {heard}
        </p>
      )}
      {reply && state !== "listening" && <AnswerCard reply={reply} t={t} />}

      <p className="at-voice-note">{t("voiceNote")}</p>
    </div>
  );
}
