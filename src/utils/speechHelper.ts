import { playRecordedSpeech, recordedAll, recordedParts } from "./privateAudio";
import { speechSpeedFactor } from "./speechSpeed";
/**
 * Helper to find the best available TTS voice for a given language.
 * Prioritizes high-quality / natural voices when available.
 */

import { isAudioMuted } from "./audioMute";

import type {ContentLanguage} from '@/content/validation';
import {ICELANDIC_ORDINARY_ACTIVATION} from '@/content/icelandicOrdinaryActivation';
type GameLanguage = ContentLanguage | typeof ICELANDIC_ORDINARY_ACTIVATION.code;

const LANG_TAGS: Record<GameLanguage, readonly string[]> = {
  is: ICELANDIC_ORDINARY_ACTIVATION.voiceTags,
  sv: ["sv-SE", "sv"],
  fi: ["fi-FI", "fi"],
  da: ["da-DK", "da"],
  nb: ["nb-NO", "nb", "no-NO", "no"],
  fr: ["fr-FR", "fr-CA", "fr"],
  en: ["en-GB", "en-AU", "en-US", "en"],
  sr: ["sr-RS", "sr"],
  de: ["de-DE", "de"],
  es: ["es-ES", "es"],
  'zh-Hans': ["zh-CN", "zh-Hans"],
  ja: ["ja-JP", "ja"],
  ko: ["ko-KR", "ko"],
};

// Prefer voices whose name contains these keywords (higher quality)
const QUALITY_KEYWORDS = ["natural", "premium", "enhanced", "neural", "wavenet", "online"];

function scoreVoice(voice: SpeechSynthesisVoice, langTags: readonly string[]): number {
  let score = 0;
  const voiceLang = voice.lang.replace(/_/g, "-").toLowerCase();
  const voiceName = voice.name.toLowerCase();

  // Exact lang match gets highest score
  const tagIndex = langTags.findIndex(
    (tag) => voiceLang === tag.toLowerCase() || voiceLang.startsWith(`${tag.toLowerCase()}-`)
  );
  if (tagIndex === -1) return -1; // No match at all
  score += (langTags.length - tagIndex) * 10; // Earlier tags = better match

  // Prefer local/default voices
  if (voice.localService) score += 3;

  // Prefer high-quality voices
  if (QUALITY_KEYWORDS.some((kw) => voiceName.includes(kw))) score += 5;

  // Voice gender is not a reliable measure of pronunciation quality.

  return score;
}

/** A phone sometimes accepts a text and never starts to read it. Then it gets one more try. */
export const SPEECH_START_LIMIT = 2500;
let speechRequestId = 0;
export type SpeechResult = "spoken" | "cancelled" | "unavailable" | "error";
let finishActiveSpeech: ((result: SpeechResult) => void) | undefined;

export function cancelSpeech(): void {
  speechRequestId++;
  finishActiveSpeech?.("cancelled");
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

function loadVoices(language: GameLanguage, text: string): Promise<void> {
  const synth = window.speechSynthesis;
  if (getBestVoice(language, text)) return Promise.resolve();
  return new Promise((resolve) => {
    const finish = () => {
      clearTimeout(timer);
      synth.removeEventListener("voiceschanged", changed);
      resolve();
    };
    const changed = () => {
      if (getBestVoice(language, text)) finish();
    };
    const timer = setTimeout(finish, 1200);
    synth.addEventListener("voiceschanged", changed);
    changed();
  });
}

export function getBestVoice(language: GameLanguage, text = "", excluded: SpeechSynthesisVoice[] = []): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;

  const cyrillic = /[\u0400-\u04ff]/u.test(text);
  const langTags = language === "sr"
    ? (cyrillic ? ["sr-Cyrl-RS", "sr-RS", "sr"] : ["sr-Latn-RS", "sr-RS", "sr"])
    : LANG_TAGS[language];
  let bestVoice: SpeechSynthesisVoice | null = null;
  let bestScore = -1;

  for (const voice of voices) {
    if (excluded.includes(voice)) continue;
    if (typeof navigator !== "undefined" && navigator.onLine === false && !voice.localService) continue;
    const tag = voice.lang.replace(/_/g, "-").toLowerCase();
    // Never explicitly select a Serbian voice for the opposite writing system.
    if (language === "sr" && ((cyrillic && tag.includes("-latn")) || (!cyrillic && tag.includes("-cyrl")))) continue;
    const score = scoreVoice(voice, langTags);
    if (score > bestScore) {
      bestScore = score;
      bestVoice = voice;
    }
  }

  return bestVoice;
}

export function getLangTag(language: GameLanguage): string {
  return LANG_TAGS[language][0];
}

/**
 * Speak text with the best available voice for the language.
 * Returns a promise that resolves when speaking is done.
 */
export async function speakText(
  text: string,
  language: GameLanguage,
  options?: { /** The first recording names the category of the clue that follows. */ category?: boolean; /** The voice of the phone or computer, also when there is a recording. */ deviceVoice?: boolean; rate?: number; pitch?: number; volume?: number; /** The texts of the recordings, when they are not the text itself. */ recorded?: { text: string; language: string }[] }
): Promise<SpeechResult> {
  if (typeof window === "undefined") return "unavailable";
  text = text.normalize("NFC").trim();
  const recording = options?.deviceVoice ? undefined : (options?.recorded && recordedAll(options.recorded)) ?? recordedParts(text, language);
  if (!recording && !("speechSynthesis" in window)) return "unavailable";
  if (!text) return "cancelled";

  cancelSpeech();
  const requestId = speechRequestId;

  if (isAudioMuted()) return "cancelled";

  if (recording) {
    const player = playRecordedSpeech(recording, options?.volume, options?.category);
    const result = await new Promise<SpeechResult | "failed">(resolve => {
      const finish = (value: SpeechResult | "failed") => {
        if (finishActiveSpeech === stop) finishActiveSpeech = undefined;
        resolve(value);
      };
      const stop = (value: SpeechResult) => { player.stop(); finish(value); };
      finishActiveSpeech = stop;
      void player.done.then(value => finish(value === "blocked" ? "error" : value));
    });
    // A recording that could not be fetched, for example offline, is read by the device.
    if (result !== "failed") return result;
    if (requestId !== speechRequestId || isAudioMuted()) return "cancelled";
    if (!("speechSynthesis" in window)) return "unavailable";
  }

  // Ensure voices are loaded
  await loadVoices(language, text);
  if (requestId !== speechRequestId || isAudioMuted()) return "cancelled";

  const voice = getBestVoice(language, text);
  // Some phones never tell which voices they have, but still read when they are told the language.
  const unknownVoices = !voice && window.speechSynthesis.getVoices().length === 0;
  if (!voice && !unknownVoices) {
    // Inform about the missing voice without intercepting the game keyboard.
    // This passive notice has no action button; it remains visible and announced.
    // Never shown to the child: the missing voice belongs to the device, not to the exercise.
    return "unavailable";
  }

  return new Promise<SpeechResult>((resolve) => {
    const finish = (result: SpeechResult) => {
      clearTimeout(waiting);
      if (finishActiveSpeech === finish) finishActiveSpeech = undefined;
      resolve(result);
    };
    let waiting: ReturnType<typeof setTimeout> | undefined;
    finishActiveSpeech = finish;
    const startVoice = (selectedVoice: SpeechSynthesisVoice | null, retried = false) => {
    const lang = selectedVoice?.lang || getLangTag(language);
    const utterance = new SpeechSynthesisUtterance(/^\p{Lu}$/u.test(text.trim()) ? text.trim().toLocaleLowerCase(lang) : text);
    let started = false, replaced = false;
    utterance.onstart = () => { started = true; clearTimeout(waiting); };
    if (selectedVoice) utterance.voice = selectedVoice;
    utterance.lang = lang;
    utterance.rate = (options?.rate ?? 0.85) * speechSpeedFactor();
    utterance.pitch = options?.pitch ?? 1;
    utterance.volume = options?.volume ?? 1;

    utterance.onend = () => { if (!replaced) finish("spoken"); };
    utterance.onerror = (event) => {
      if (replaced) return;
      if (requestId !== speechRequestId || isAudioMuted()) { finish("cancelled"); return; }
      // Retry once with another matching voice only if no speech has begun.
      if (!started && !retried && ["network", "voice-unavailable", "synthesis-unavailable", "synthesis-failed"].includes(event.error)) {
        const fallback = getBestVoice(language, text, selectedVoice ? [selectedVoice] : []);
        if (fallback) { startVoice(fallback, true); return; }
      }
      finish(event.error === "canceled" || event.error === "interrupted" ? "cancelled" : "error");
    };

    // Small buffer for voice loading stability
    setTimeout(() => {
      if (requestId !== speechRequestId || isAudioMuted()) {
        finish("cancelled");
        return;
      }
      try {
        window.speechSynthesis.speak(utterance);
        waiting = setTimeout(() => {
          if (started || requestId !== speechRequestId) return;
          if (window.speechSynthesis.speaking) return;
          if (retried) { finish("error"); return; }
          replaced = true;
          window.speechSynthesis.cancel();
          window.speechSynthesis.resume?.();
          startVoice(getBestVoice(language, text, selectedVoice ? [selectedVoice] : []) ?? getBestVoice(language, text), true);
        }, SPEECH_START_LIMIT);
      } catch {
        finish("error");
      }
    }, 50);
    };
    startVoice(voice);
  });
}


// Stop active and pending speech immediately when the shared sound switch changes.
if (typeof window !== "undefined") {
  window.addEventListener("blomkampen:audio-muted", () => {
    if (isAudioMuted()) cancelSpeech();
  });
}
