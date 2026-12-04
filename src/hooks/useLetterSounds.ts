import { useCallback, useRef } from "react";
import { isAudioMuted } from "@/utils/audioMute";

/**
 * Generates child-friendly sound effects for correct/wrong letter guesses
 * using the Web Audio API – no external files needed.
 */
export const useLetterSounds = () => {
  const audioCtxRef = useRef<AudioContext | null>(null);

  const getCtx = useCallback(() => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioContext();
    }
    return audioCtxRef.current;
  }, []);

  /** Happy rising "ding" for a correct letter */
  const playCorrectSound = useCallback(() => {
    if (isAudioMuted()) return;
    try {
      const ctx = getCtx();
      const now = ctx.currentTime;

      // Two quick rising tones (like a xylophone)
      const notes = [523.25, 659.25]; // C5, E5
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.12);
        gain.gain.setValueAtTime(0.3, now + i * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.12);
        osc.stop(now + i * 0.12 + 0.35);
      });
    } catch {
      // Audio not supported
    }
  }, [getCtx]);

  /** Soft low "boop" for a wrong letter */
  const playWrongSound = useCallback(() => {
    if (isAudioMuted()) return;
    try {
      const ctx = getCtx();
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(200, now + 0.25);
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.35);
    } catch {
      // Audio not supported
    }
  }, [getCtx]);

  return { playCorrectSound, playWrongSound };
};
