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
 * Between a category and its clue the pause is half as long (owner's decision 1 January 2027). Most of it was silence
 * inside the category's own recording: measured at least 0.97 s after a Swedish one and 0.48 s after an English one.
 * So the clue follows at once, and a piece of that silence is left out: whole MP3 frames of 24 ms and 288 bytes.
 */
const FRAME = 288, UNHEARD = { swedish: 18, english: 6 };
export const withoutTail = (bytes: number, english: boolean): number => {
  const cut = FRAME * (english ? UNHEARD.english : UNHEARD.swedish);
  return bytes > cut * 2 ? bytes - cut : bytes;
};

/**
 * The English voice was recorded much slower than the Swedish one (-35 % against -10 %, see azure-audio.cjs).
 * The owner's decision 28 December 2026: first 5 % faster and then, after he compared the film at four speeds,
 * another 20 % (1.05 x 1.2) everywhere. The speed control makes it slower when needed.
 */
export const ENGLISH_PACE = 1.26;
const englishRecordings = new Set(Object.values(recordings.speech.en ?? {}));
export const recordingPace = (url: string, english: ReadonlySet<string> = englishRecordings) => english.has(url) ? ENGLISH_PACE : 1;

/**
 * Several recordings share a file (see fetch-private-audio.cjs): "/ljud/x.mp3#120-480" is a part of it.
 * Cloudflare always sends the whole file, so it is kept for a while: the next word is often in the same one.
 */
const files = new Map<string, Promise<ArrayBuffer>>(), KEPT = 24;
const partOf = (url: string) => /^(.+)#(\d+)-(\d+)$/.exec(url);
function fetched(file: string): Promise<ArrayBuffer> {
  let bytes = files.get(file);
  if (!bytes) {
    bytes = fetch(file).then(async reply => {
      if (!reply.ok || reply.headers.get("content-type")?.includes("text/html")) throw new Error("No recording");
      return reply.arrayBuffer();
    });
    files.set(file, bytes);
    bytes.catch(() => files.delete(file));
    if (files.size > KEPT) files.delete(files.keys().next().value!);
  }
  return bytes;
}
async function cutOut([, file, start, end]: RegExpExecArray, length = (bytes: number) => bytes): Promise<Blob> {
  const all = await fetched(file), from = Number(start);
  if (all.byteLength < Number(end)) throw new Error("No recording");
  return new Blob([all.slice(from, from + length(Number(end) - from))], { type: "audio/mpeg" });
}
/** A short silence. A phone only lets a player start in the tap itself, before the file has come. */
const SILENCE = "data:audio/wav;base64," + btoa("RIFFd\x06\x00\x00WAVEfmt \x10\x00\x00\x00\x01\x00\x01\x00@\x1f\x00\x00@\x1f\x00\x00\x01\x00\x08\x00data@\x06\x00\x00" + "\x80".repeat(1600));

/** Plays recordings at the chosen speed. "failed" means that something could not be heard. "category": the first one names the category of the clue after it. */
export function playRecordedSpeech(urls: readonly string[], volume = 1, category = false): { done: Promise<"spoken" | "failed" | "blocked">; stop: () => void } {
  // One player for all parts: a phone lets it continue without a new tap.
  const audio = new Audio(partOf(urls[0]) ? SILENCE : urls[0]);
  let stopped = false;
  let cut: string | undefined;
  const forget = () => { if (cut) URL.revokeObjectURL(cut); cut = undefined; };
  let pause: ReturnType<typeof setTimeout> | undefined;
  const done = new Promise<"spoken" | "failed" | "blocked">(settle => {
    const resolve = (result: "spoken" | "failed" | "blocked") => { audio.onended = null; audio.onerror = null; forget(); settle(result); };
    const refused = (error: unknown) => (error as { name?: string })?.name === "NotAllowedError";
    const play = (index: number) => {
      const part = partOf(urls[index]);
      if (!part) { start(index, index ? urls[index] : undefined); return; }
      const closeToNext = category && index === 0 && urls.length > 1;
      cutOut(part, closeToNext ? bytes => withoutTail(bytes, englishRecordings.has(urls[0])) : undefined).then(blob => {
        if (stopped) return;
        // The next part is fetched already now, so that the network does not make the pause longer.
        const following = urls[index + 1] ? partOf(urls[index + 1]) : null;
        if (following) fetched(following[1]).catch(() => undefined);
        forget();
        audio.loop = false;
        start(index, cut = URL.createObjectURL(blob));
      }, () => { if (!stopped) { audio.pause(); resolve("failed"); } });
    };
    const start = (index: number, source?: string) => {
      if (source) audio.src = source;
      const speed = speechSpeedFactor(), pace = speed * recordingPace(urls[index]);
      audio.preservesPitch = true;
      audio.defaultPlaybackRate = pace;
      audio.playbackRate = pace;
      audio.volume = volume;
      audio.onended = () => {
        if (index + 1 === urls.length) resolve("spoken");
        else pause = setTimeout(() => play(index + 1), category && index === 0 ? 0 : PART_PAUSE / speed);
      };
      audio.onerror = () => resolve("failed");
      audio.play().catch((error: unknown) => {
        if (!stopped) resolve(refused(error) ? "blocked" : "failed");
      });
    };
    if (partOf(urls[0])) {
      audio.loop = true;
      audio.volume = volume;
      // When the recording takes over, the silence is interrupted: only a refusal means anything here.
      audio.play().catch((error: unknown) => { if (!stopped && refused(error)) { stopped = true; resolve("blocked"); } });
    }
    play(0);
  });
  return { done, stop: () => { stopped = true; clearTimeout(pause); audio.onended = null; audio.onerror = null; audio.pause(); forget(); } };
}
