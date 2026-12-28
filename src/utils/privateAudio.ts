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

/** The same key as speechKey in fetch-private-audio.cjs: a full stop after a single word is not heard. */
export const speechKey = (text: string) => text.normalize("NFC").trim().toLocaleLowerCase("sv").replace(/^([^\s.]+)\.$/, "$1");

/** Only an exact text has a recording. */
export const recordedSpeech = (text: string, language: string, list = recordings) =>
  own(own(list.speech, language), speechKey(text));

/**
 * The recordings of a text, in order. "Vilket rimmar? … katt" may be one recording or
 * one for each part, so every question and word is recorded only once. If any part is
 * missing the device voice reads everything: two voices are never mixed in one text.
 */
export function recordedParts(text: string, language: string, list = recordings): string[] | undefined {
  const whole = recordedSpeech(text, language, list);
  if (whole) return [whole];
  const parts = text.split("…").map(part => part.trim()).filter(Boolean).map(part => recordedSpeech(part, language, list));
  return parts.length > 1 && parts.every((url): url is string => !!url) ? parts : undefined;
}

/** One recording for each text, or none at all: a recording is never mixed with the device voice. */
export function recordedAll(texts: readonly { text: string; language: string }[], list = recordings): string[] | undefined {
  const urls = texts.map(({ text, language }) => recordedSpeech(text, language, list));
  return urls.length > 0 && urls.every((url): url is string => !!url) ? urls : undefined;
}

export const PART_PAUSE = 450;

/**
 * The English voice was recorded much slower than the Swedish one (-35 % against -10 %, see azure-audio.cjs).
 * The owner's decision 28 December 2026: first 5 % faster and then, after he compared the film at four speeds,
 * another 20 % (1.05 x 1.2) everywhere. The speed control makes it slower when needed.
 */
export const ENGLISH_PACE = 1.26;
const englishRecordings = new Set(Object.values(recordings.speech.en ?? {}));
export const recordingPace = (url: string, english: ReadonlySet<string> = englishRecordings) => english.has(url) ? ENGLISH_PACE : 1;

/** Plays recordings at the chosen speed. "failed" means that something could not be heard. */
export function playRecordedSpeech(urls: readonly string[], volume = 1): { done: Promise<"spoken" | "failed" | "blocked">; stop: () => void } {
  // One player for all parts: a phone lets it continue without a new tap.
  const audio = new Audio(urls[0]);
  let stopped = false;
  let pause: ReturnType<typeof setTimeout> | undefined;
  const done = new Promise<"spoken" | "failed" | "blocked">(resolve => {
    const play = (index: number) => {
      if (index) audio.src = urls[index];
      const speed = speechSpeedFactor(), pace = speed * recordingPace(urls[index]);
      audio.preservesPitch = true;
      audio.defaultPlaybackRate = pace;
      audio.playbackRate = pace;
      audio.volume = volume;
      audio.onended = () => {
        if (index + 1 === urls.length) resolve("spoken");
        else pause = setTimeout(() => play(index + 1), PART_PAUSE / speed);
      };
      audio.onerror = () => resolve("failed");
      audio.play().catch((error: unknown) => {
        if (!stopped) resolve((error as { name?: string })?.name === "NotAllowedError" ? "blocked" : "failed");
      });
    };
    play(0);
  });
  return { done, stop: () => { stopped = true; clearTimeout(pause); audio.onended = null; audio.onerror = null; audio.pause(); } };
}
