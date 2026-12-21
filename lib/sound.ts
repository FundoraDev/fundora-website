"use client";
// Tiny synthesized tones: no audio files. Off by default, and the AudioContext
// is only created after the visitor turns sound on (a user gesture).
let ctx: AudioContext | null = null;

const TONES = {
  tap: [660, 0.06],
  chime: [988, 0.35],
  win: [784, 0.25],
  soft: [440, 0.12],
} as const;

export function playTone(name: keyof typeof TONES, enabled: boolean) {
  if (!enabled || typeof window === "undefined") return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    const [freq, dur] = TONES[name];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur + 0.02);
  } catch {
    /* audio unavailable: stay silent */
  }
}

export function closeAudio() {
  void ctx?.close();
  ctx = null;
}
