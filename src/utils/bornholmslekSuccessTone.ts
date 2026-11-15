import { isAudioMuted } from "./audioMute";

/**
 * Original, very quiet two-note feedback for Bornholmslek.
 * No external sound asset or copyrighted applause.
 * Trigger ONLY as a result of a child's correct answer.
 */
export const successToneDesign = {
  frequenciesHz: [523.25, 659.25] as const, // C5 then E5 (gentle major third)
  noteStartsSeconds: [0, 0.105] as const,
  noteLengthSeconds: 0.205,
  peakGain: 0.025,
  attackSeconds: 0.012,
  releaseSeconds: 0.175,
} as const;

let sharedContext: AudioContext | null = null;
const activeGains = new Set<GainNode>();
let lastStartSeconds = -Infinity;

/** Pure decision helper: easy to test independently of a real speaker. */
export function shouldPlayBornholmslekSuccessTone(options: {
  correct: boolean;
  alreadySolved: boolean;
  muted: boolean;
  globallyMuted: boolean;
}): boolean {
  return options.correct && !options.alreadySolved && !options.muted && !options.globallyMuted;
}

/** Fade any in-progress success note if the child mutes, replays or skips. */
export function stopBornholmslekSuccessTone(): void {
  const ctx = sharedContext;
  if (!ctx) return;
  for (const gain of activeGains) {
    const now = ctx.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
    gain.gain.linearRampToValueAtTime(0.0001, now + 0.014);
  }
}

/** Called synchronously inside the child's answer click (mobile audio gesture). */
export function playBornholmslekSuccessTone(options: {
  correct: boolean;
  alreadySolved: boolean;
  muted: boolean;
}): boolean {
  if (!shouldPlayBornholmslekSuccessTone({...options, globallyMuted: isAudioMuted()})) return false;
  if (typeof window === "undefined" || typeof window.AudioContext !== "function") return false;
  try {
    const ctx = sharedContext ?? (sharedContext = new window.AudioContext());
    if (ctx.state === "closed") return false;
    if (ctx.state === "suspended") void ctx.resume().catch(() => undefined);
    const start = ctx.currentTime + 0.008;
    // An accidental double tap must not stack chimes.
    if (start - lastStartSeconds < 0.20) return false;
    lastStartSeconds = start;

    for (let i = 0; i < successToneDesign.frequenciesHz.length; i++) {
      const oscillator = ctx.createOscillator();
      const envelope = ctx.createGain();
      const noteStart = start + successToneDesign.noteStartsSeconds[i];
      const noteEnd = noteStart + successToneDesign.noteLengthSeconds;
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(successToneDesign.frequenciesHz[i], noteStart);
      envelope.gain.setValueAtTime(0.0001, noteStart);
      envelope.gain.linearRampToValueAtTime(successToneDesign.peakGain, noteStart + successToneDesign.attackSeconds);
      envelope.gain.exponentialRampToValueAtTime(0.0001, noteStart + successToneDesign.releaseSeconds);
      oscillator.connect(envelope);
      envelope.connect(ctx.destination);
      activeGains.add(envelope);
      oscillator.onended = () => {
        activeGains.delete(envelope);
        oscillator.disconnect();
        envelope.disconnect();
      };
      oscillator.start(noteStart);
      oscillator.stop(noteEnd);
    }
    return true;
  } catch {
    // Keep the game playable even if a device refuses Web Audio.
    return false;
  }
}
