"use client";
// The browser's own speech: recognition (Web Speech API) to ask, synthesis to
// read answers aloud. Nothing here sends audio anywhere by itself; Chrome's
// recognition may use Google's service, which the page says.

type Rec = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

function RecognitionClass(): (new () => Rec) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export const canListen = () => RecognitionClass() !== null;
export const canSpeak = () => typeof window !== "undefined" && "speechSynthesis" in window;

/** Why listening stopped without words: a text key in lib/home/uiText.ts */
export type ListenError = "noMic" | "micBlocked" | "heardNothing";

export type Listening = {
  /** Final words, or a ListenError key */
  result: Promise<{ text: string } | { error: ListenError }>;
  stop(): void;
};

/** Listen once. onPartial shows the words while the person is still speaking. */
export function listen(lang: string, onPartial?: (text: string) => void): Listening {
  const R = RecognitionClass();
  if (!R) return { result: Promise.resolve({ error: "noMic" }), stop() {} };
  const rec = new R();
  rec.lang = lang;
  rec.interimResults = true;
  rec.maxAlternatives = 1;
  rec.continuous = false;
  let text = "";
  let error: ListenError | null = null;
  const result = new Promise<{ text: string } | { error: ListenError }>((resolve) => {
    rec.onresult = (e) => {
      text = Array.from(e.results).map((r) => r[0]?.transcript ?? "").join(" ").trim();
      onPartial?.(text);
    };
    rec.onerror = (e) => {
      error = e.error === "not-allowed" || e.error === "service-not-allowed" ? "micBlocked"
        : e.error === "audio-capture" ? "noMic"
        : e.error === "no-speech" || e.error === "aborted" ? "heardNothing"
        : "heardNothing";
      console.warn("[voice] recognition error", e.error);
    };
    rec.onend = () => resolve(text ? { text } : { error: error ?? "heardNothing" });
  });
  try {
    rec.start();
  } catch (err) {
    console.error("[voice] could not start listening", err);
    return { result: Promise.resolve({ error: "noMic" }), stop() {} };
  }
  return { result, stop: () => rec.stop() };
}

/** The best installed voice for a language ("te-IN" → a Telugu voice, else none) */
function voiceFor(lang: string): SpeechSynthesisVoice | undefined {
  const voices = speechSynthesis.getVoices();
  const base = lang.slice(0, 2).toLowerCase();
  return voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase())
    ?? voices.find((v) => v.lang.toLowerCase().startsWith(base));
}

/** Read text aloud; resolves when it ends or is stopped */
export function speak(text: string, lang: string): Promise<void> {
  if (!canSpeak() || !text) return Promise.resolve();
  speechSynthesis.cancel();
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    const v = voiceFor(lang);
    if (v) u.voice = v;
    u.lang = v?.lang ?? lang;
    u.rate = 0.95;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    speechSynthesis.speak(u);
  });
}

export function stopSpeaking() {
  if (canSpeak()) speechSynthesis.cancel();
}
