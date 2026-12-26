import { speechSpeedFactor } from "./speechSpeed";

/**
 * Approved recordings, fetched when the game is built (scripts/fetch-private-audio.cjs).
 * The file is missing in tests and local copies; then the game uses the device voice.
 */
type PrivateAudio = { effects: Record<string, string>; speech: Record<string, Record<string, string>> };
const found = import.meta.glob<PrivateAudio>("/src/content/private-audio.generated.json", { eager: true, import: "default" });
const recordings: PrivateAudio = Object.values(found)[0] ?? { effects: {}, speech: {} };
const own = <T,>(map: Record<string, T> | undefined, key: string): T | undefined =>
  map && Object.prototype.hasOwnProperty.call(map, key) ? map[key] : undefined;

export const recordedEffect = (id: string) => own(recordings.effects, id);

/** Only an exact text has a recording. The same key as in fetch-private-audio.cjs. */
export const recordedSpeech = (text: string, language: string, list = recordings) =>
  own(own(list.speech, language), text.normalize("NFC").trim().toLocaleLowerCase("sv"));

/** Plays a recorded text at the chosen speed. "failed" means that nothing was heard. */
export function playRecordedSpeech(url: string, volume = 1): { done: Promise<"spoken" | "failed" | "blocked">; stop: () => void } {
  const audio = new Audio(url);
  audio.preservesPitch = true;
  audio.playbackRate = speechSpeedFactor();
  audio.volume = volume;
  let stopped = false;
  const done = new Promise<"spoken" | "failed" | "blocked">(resolve => {
    audio.onended = () => resolve("spoken");
    audio.onerror = () => resolve("failed");
    audio.play().catch((error: unknown) => {
      if (!stopped) resolve((error as { name?: string })?.name === "NotAllowedError" ? "blocked" : "failed");
    });
  });
  return { done, stop: () => { stopped = true; audio.onended = null; audio.onerror = null; audio.pause(); } };
}
