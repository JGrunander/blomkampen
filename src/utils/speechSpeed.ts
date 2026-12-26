import { useSyncExternalStore } from "react";

/**
 * Shared speaking speed for every game (owner order 19 December, A28).
 * 100 is the ordinary speed; it can only be made slower. Only speech reads this
 * value. Animal sounds and effects are recordings with their own players.
 */
export const SPEECH_SPEED_MIN = 50;
export const SPEECH_SPEED_NORMAL = 100;
export const SPEECH_SPEED_STEP = 5;

type SpeechSpeedState = { percent: number; keep: boolean };
let state: SpeechSpeedState = { percent: SPEECH_SPEED_NORMAL, keep: true };
const listeners = new Set<() => void>();

function update(next: SpeechSpeedState) {
  if (next.percent === state.percent && next.keep === state.keep) return;
  state = next;
  listeners.forEach(listener => listener());
}

export function setSpeechSpeed(percent: number): void {
  if (!Number.isFinite(percent)) return;
  const stepped = Math.round(percent / SPEECH_SPEED_STEP) * SPEECH_SPEED_STEP;
  update({ ...state, percent: Math.min(SPEECH_SPEED_NORMAL, Math.max(SPEECH_SPEED_MIN, stepped)) });
}

export function setKeepSpeechSpeed(keep: boolean): void {
  update({ ...state, keep });
}

/** A new task starts at the ordinary speed unless the player keeps the chosen one. */
export function startSpeechSpeedTask(): void {
  if (!state.keep) update({ ...state, percent: SPEECH_SPEED_NORMAL });
}

/** Factor for a speech rate: 1 at the ordinary speed, .5 at the slowest. */
export function speechSpeedFactor(): number {
  return state.percent / 100;
}

export function useSpeechSpeed(): SpeechSpeedState {
  return useSyncExternalStore(
    listener => { listeners.add(listener); return () => { listeners.delete(listener); }; },
    () => state,
    () => state,
  );
}
