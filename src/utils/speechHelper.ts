/**
 * Helper to find the best available TTS voice for a given language.
 * Prioritizes high-quality / natural voices when available.
 */

import { isAudioMuted } from "./audioMute";

import type {ContentLanguage} from '@/content/validation';
type GameLanguage = ContentLanguage;

const LANG_TAGS: Record<GameLanguage, string[]> = {
  sv: ["sv-SE", "sv"],
  fr: ["fr-FR", "fr-CA", "fr"],
  en: ["en-US", "en-GB", "en-AU", "en"],
  sr: ["sr-RS", "sr"],
  de: ["de-DE", "de"],
  es: ["es-ES", "es"],
  'zh-Hans': ["zh-CN", "zh-Hans"],
  ja: ["ja-JP", "ja"],
  ko: ["ko-KR", "ko"],
};

// Prefer voices whose name contains these keywords (higher quality)
const QUALITY_KEYWORDS = ["natural", "premium", "enhanced", "neural", "wavenet", "online"];

function scoreVoice(voice: SpeechSynthesisVoice, langTags: string[]): number {
  let score = 0;
  const voiceLang = voice.lang.toLowerCase();
  const voiceName = voice.name.toLowerCase();

  // Exact lang match gets highest score
  const tagIndex = langTags.findIndex(
    (tag) => voiceLang === tag.toLowerCase() || voiceLang.startsWith(tag.toLowerCase())
  );
  if (tagIndex === -1) return -1; // No match at all
  score += (langTags.length - tagIndex) * 10; // Earlier tags = better match

  // Prefer local/default voices
  if (voice.localService) score += 3;

  // Prefer high-quality voices
  if (QUALITY_KEYWORDS.some((kw) => voiceName.includes(kw))) score += 5;

  // Prefer female voices for children's app (often clearer)
  if (voiceName.includes("female") || voiceName.includes("woman")) score += 2;

  return score;
}

let cachedVoices: SpeechSynthesisVoice[] = [];
let speechRequestId = 0;

export function cancelSpeech(): void {
  speechRequestId++;
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      cachedVoices = voices;
      resolve(voices);
      return;
    }
    // Chrome loads voices async
    window.speechSynthesis.onvoiceschanged = () => {
      cachedVoices = window.speechSynthesis.getVoices();
      resolve(cachedVoices);
    };
    // Fallback timeout
    setTimeout(() => {
      cachedVoices = window.speechSynthesis.getVoices();
      resolve(cachedVoices);
    }, 200);
  });
}

export function getBestVoice(language: GameLanguage): SpeechSynthesisVoice | null {
  const voices = cachedVoices.length > 0 ? cachedVoices : window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;

  const langTags = LANG_TAGS[language];
  let bestVoice: SpeechSynthesisVoice | null = null;
  let bestScore = -1;

  for (const voice of voices) {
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
  options?: { rate?: number; pitch?: number; volume?: number }
): Promise<void> {
  if (!("speechSynthesis" in window)) return;

  const requestId = ++speechRequestId;
  window.speechSynthesis.cancel();

  if (isAudioMuted()) return;

  // Ensure voices are loaded
  await loadVoices();
  if (requestId !== speechRequestId || isAudioMuted()) return;

  return new Promise<void>((resolve) => {
    const utterance = new SpeechSynthesisUtterance(text);

    // Set the best voice
    const voice = getBestVoice(language);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = getLangTag(language);
    }

    // Natural variation for child-friendly sound
    utterance.rate = options?.rate ?? 0.75 + Math.random() * 0.15;
    utterance.pitch = options?.pitch ?? 1.0 + Math.random() * 0.2;
    utterance.volume = options?.volume ?? 0.9 + Math.random() * 0.1;

    utterance.onend = () => resolve();
    utterance.onerror = () => resolve();

    // Small buffer for voice loading stability
    setTimeout(() => {
      if (requestId !== speechRequestId || isAudioMuted()) {
        resolve();
        return;
      }
      window.speechSynthesis.speak(utterance);
    }, 50);
  });
}

// Pre-load voices on import
if (typeof window !== "undefined" && "speechSynthesis" in window) {
  loadVoices();
}

