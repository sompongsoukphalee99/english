// Lightweight Web Audio API game sound effects (zero external audio files)

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (Ctor) audioCtx = new Ctor();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = "sine",
  gainPeak = 0.14
) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const sfx = {
  correct(muted: boolean, combo = 1) {
    if (muted) return;
    const boost = Math.min(combo - 1, 6) * 45;
    playTone(523.25 + boost, 0, 0.11, "sine", 0.13);
    playTone(659.25 + boost, 0.07, 0.16, "triangle", 0.14);
    if (navigator.vibrate) navigator.vibrate(15);
  },

  wrong(muted: boolean) {
    if (muted) return;
    playTone(210, 0, 0.12, "triangle", 0.12);
    playTone(170, 0.09, 0.16, "triangle", 0.1);
    if (navigator.vibrate) navigator.vibrate([25, 30, 25]);
  },

  fanfare(muted: boolean) {
    if (muted) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => playTone(n, i * 0.085, 0.24, "triangle", 0.15));
    if (navigator.vibrate) navigator.vibrate([20, 40, 40]);
  },

  click(muted: boolean) {
    if (muted) return;
    playTone(440, 0, 0.04, "sine", 0.05);
  },
};
