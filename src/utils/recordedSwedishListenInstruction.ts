import type { SpeechResult } from "./speechHelper";

const instructionUrl = new URL("../assets/bornholmslek/voice/azure-vad-ar-det-som-later.mp3", import.meta.url).href;

// Only the approved Swedish listening prompt; no changes to effect sounds or other speech.
export function startSwedishListenInstruction(language: string, text: string):
  { result: Promise<SpeechResult>; cancel: () => void } | null {
  if (language !== "sv" || text !== "Vad är det som låter?" ||
      typeof Audio === "undefined" || typeof Audio.prototype.addEventListener !== "function") return null;
  let clip: HTMLAudioElement;
  try { clip = new Audio(instructionUrl); } catch { return null; }
  let settle!: (result: SpeechResult) => void;
  const result = new Promise<SpeechResult>(resolve => { settle = resolve; });
  let finished = false;
  let timeout: ReturnType<typeof setTimeout>;
  const finish = (status: SpeechResult) => {
    if (finished) return;
    finished = true;
    clearTimeout(timeout);
    clip.removeEventListener("ended", ended);
    clip.removeEventListener("error", failed);
    if (status !== "spoken") {
      try { clip.pause(); } catch { /* do not prevent fallback */ }
    }
    settle(status);
  };
  const ended = () => finish("spoken");
  const failed = () => finish("error");
  clip.addEventListener("ended", ended);
  clip.addEventListener("error", failed);
  // A stalled download must not block the exercise indefinitely.
  timeout = setTimeout(failed, 10000);
  try { void Promise.resolve(clip.play()).catch(failed); } catch { failed(); }
  return { result, cancel: () => finish("cancelled") };
}
