/**
 * Helper to find the best available TTS voice for a given language.
 * Prioritizes high-quality / natural voices when available.
 */

import { toast } from "sonner";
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

  // Prefer female voices for children's app (often clearer)
  if (voiceName.includes("female") || voiceName.includes("woman")) score += 2;

  return score;
}

let speechRequestId = 0;
let finishActiveSpeech: (() => void) | undefined;

const MISSING_VOICE: Record<GameLanguage, string> = {
  sv: "Röst för språket saknas på enheten. Prova en annan webbläsare eller installera språkets talsyntesröst.",
  en: "No voice for this language is available. Try another browser or install a text-to-speech voice for the language.",
  sr: "Глас за овај језик није доступан. Пробајте други прегледач или инсталирајте глас за овај језик.",
  fr: "Aucune voix disponible pour cette langue. Essayez un autre navigateur ou installez une voix pour cette langue.",
  de: "Keine Stimme für diese Sprache verfügbar. Versuche einen anderen Browser oder installiere eine passende Sprachstimme.",
  es: "No hay una voz disponible para este idioma. Prueba otro navegador o instala una voz para este idioma.",
  "zh-Hans": "此设备没有该语言的语音。请尝试其他浏览器或安装该语言的语音。",
  ja: "この言語の音声がありません。別のブラウザーを試すか、この言語の音声をインストールしてください。",
  ko: "이 언어의 음성이 없습니다. 다른 브라우저를 사용하거나 해당 언어의 음성을 설치해 주세요.",
};

export function cancelSpeech(): void {
  speechRequestId++;
  finishActiveSpeech?.();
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

export function getBestVoice(language: GameLanguage, text = ""): SpeechSynthesisVoice | null {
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
  options?: { rate?: number; pitch?: number; volume?: number }
): Promise<void> {
  if (typeof window === "undefined" || !("speechSynthesis" in window) || !text.trim()) return;

  cancelSpeech();
  const requestId = speechRequestId;

  if (isAudioMuted()) return;

  // Ensure voices are loaded
  await loadVoices(language, text);
  if (requestId !== speechRequestId || isAudioMuted()) return;

  const voice = getBestVoice(language, text);
  if (!voice) {
    toast.info(MISSING_VOICE[language], { id: "speech-voice-unavailable" });
    return;
  }

  return new Promise<void>((resolve) => {
    const finish = () => {
      if (finishActiveSpeech === finish) finishActiveSpeech = undefined;
      resolve();
    };
    finishActiveSpeech = finish;
    const utterance = new SpeechSynthesisUtterance(text);

    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = options?.rate ?? 0.85;
    utterance.pitch = options?.pitch ?? 1;
    utterance.volume = options?.volume ?? 1;

    utterance.onend = finish;
    utterance.onerror = finish;

    // Small buffer for voice loading stability
    setTimeout(() => {
      if (requestId !== speechRequestId || isAudioMuted()) {
        finish();
        return;
      }
      try {
        window.speechSynthesis.speak(utterance);
      } catch {
        finish();
      }
    }, 50);
  });
}

