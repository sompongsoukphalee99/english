export type Accent = "en-US" | "en-GB";

export interface SpeechSettings {
  muted: boolean;
  rate: number;
  accent: Accent;
}

const STORAGE_KEY = "lao-en-speech-settings";

export function loadSpeechSettings(): SpeechSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SpeechSettings>;
      return {
        muted: Boolean(parsed.muted),
        rate: typeof parsed.rate === "number" ? parsed.rate : 0.92,
        accent: parsed.accent === "en-GB" ? "en-GB" : "en-US",
      };
    }
  } catch {
    // ignore
  }
  return { muted: false, rate: 0.92, accent: "en-US" };
}

export function saveSpeechSettings(settings: SpeechSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

function pickVoice(accent: Accent): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  return (
    voices.find((v) => v.lang === accent) ||
    voices.find((v) => v.lang.startsWith(accent.slice(0, 2))) ||
    null
  );
}

export function speakText(
  text: string,
  settings: SpeechSettings,
  overrideRate?: number
): void {
  if (settings.muted || !text.trim()) return;
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = settings.accent;
    u.rate = overrideRate ?? settings.rate;
    const voice = pickVoice(settings.accent);
    if (voice) u.voice = voice;
    window.speechSynthesis.speak(u);
  } catch {
    // ignore speech errors
  }
}

export function stopSpeech(): void {
  if (typeof window !== "undefined" && window.speechSynthesis) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: { results: { [i: number]: { length: number; [j: number]: { transcript: string } } } }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}

export function createSpeechRecognition(): SpeechRecognitionLike | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  return Ctor ? new Ctor() : null;
}
