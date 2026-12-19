/**
 * Helper to find the best available TTS voice for a given language.
 * Prioritizes high-quality / natural voices when available.
 */

import { toast } from "sonner";
import { isAudioMuted } from "./audioMute";

import type {ContentLanguage} from '@/content/validation';
import {ICELANDIC_ORDINARY_ACTIVATION} from '@/content/icelandicOrdinaryActivation';
type GameLanguage = ContentLanguage | typeof ICELANDIC_ORDINARY_ACTIVATION.code;

type ApprovedSpeechManifest = {
  schemaVersion: number;
  id: string;
  kind: string;
  scope: string;
  locale: string;
  voice: string;
  rate: string;
  text: string;
  exerciseId: string;
  sha256: string;
  sourceManifestSha256: string;
};
const approvedSpeechFiles = import.meta.glob<string>('/src/assets/bornholmslek/ljud/speech/**/*.mp3', {
  eager: true, import: 'default', query: '?url',
});
const approvedSpeechManifests = import.meta.glob<ApprovedSpeechManifest>(
  '/src/assets/bornholmslek/ljud/speech/**/*.mp3.manifest.json',
  { eager: true, import: 'default' },
);

const LANG_TAGS: Record<GameLanguage, readonly string[]> = {
  is: ICELANDIC_ORDINARY_ACTIVATION.voiceTags,
  sv: ["sv-SE", "sv"],
  fi: ["fi-FI", "fi"],
  da: ["da-DK", "da"],
  nb: ["nb-NO", "nb", "no-NO", "no"],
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

let speechRequestId = 0;
export type SpeechResult = "spoken" | "cancelled" | "unavailable" | "error";
let finishActiveSpeech: ((result: SpeechResult) => void) | undefined;
let activeAudio: HTMLAudioElement | undefined;

const MISSING_VOICE: Record<GameLanguage, string> = {
  is: "Engin íslensk rödd er tiltæk í tækinu. Prófaðu annan vafra eða settu upp íslenska talgervilsrödd.",
  sv: "Röst för språket saknas på enheten. Prova en annan webbläsare eller installera språkets talsyntesröst.",
  fi: "Tälle kielelle ei ole puheääntä laitteessa. Kokeile toista selainta tai asenna kielen puheääni.",
  da: "Der er ingen stemme til dette sprog på enheden. Prøv en anden browser, eller installer en talesyntesestemme.",
  nb: "En stemme for dette språket finnes ikke på enheten. Prøv en annen nettleser eller installer en talesyntesestemme.",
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
  finishActiveSpeech?.("cancelled");
  activeAudio?.pause();
  activeAudio = undefined;
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

function approvedSpeechClip(text: string, language: GameLanguage, exerciseId?: string) {
  if (!exerciseId) return undefined;
  for (const [manifestPath, manifest] of Object.entries(approvedSpeechManifests)) {
    if (manifest.schemaVersion !== 1 || manifest.kind !== 'speech' || manifest.scope !== language ||
        manifest.exerciseId !== exerciseId || manifest.text.normalize('NFC').trim() !== text ||
        !/^[a-f0-9]{64}$/.test(manifest.sha256) ||
        !/^[a-f0-9]{64}$/.test(manifest.sourceManifestSha256) ||
        manifest.voice.length === 0 || !/^-?\d+(?:\.\d+)?%$/.test(manifest.rate)) continue;
    if (language === 'en' &&
        (manifest.locale !== 'en-GB' || manifest.voice !== 'en-GB-SoniaNeural' || manifest.rate !== '-35%')) continue;
    const audioPath = manifestPath.slice(0, -'.manifest.json'.length);
    const url = approvedSpeechFiles[audioPath];
    if (url) return { manifest, url };
  }
}

function playApprovedSpeech(url: string, manifest: ApprovedSpeechManifest): Promise<SpeechResult> {
  const clip = new Audio(url);
  clip.dataset.audioAssetId = manifest.id;
  clip.dataset.audioExerciseId = manifest.exerciseId;
  clip.dataset.audioSha256 = manifest.sha256;
  activeAudio = clip;
  return new Promise(resolve => {
    const finish = (result: SpeechResult) => {
      if (activeAudio === clip) activeAudio = undefined;
      if (finishActiveSpeech === finish) finishActiveSpeech = undefined;
      resolve(result);
    };
    finishActiveSpeech = finish;
    clip.onended = () => finish('spoken');
    clip.onerror = () => finish('error');
    clip.onplaying = () => window.dispatchEvent(new CustomEvent('blomkampen:approved-audio-playing', {
      detail: { assetId: manifest.id, exerciseId: manifest.exerciseId, sha256: manifest.sha256, src: clip.currentSrc },
    }));
    clip.addEventListener('ended', () => window.dispatchEvent(new CustomEvent('blomkampen:approved-audio-played', {
      detail: { assetId: manifest.id, exerciseId: manifest.exerciseId, sha256: manifest.sha256, src: clip.currentSrc },
    })), { once: true });
    void clip.play().catch(() => finish('error'));
  });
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
  options?: { rate?: number; pitch?: number; volume?: number; exerciseId?: string }
): Promise<SpeechResult> {
  if (typeof window === "undefined") return "unavailable";
  text = text.normalize("NFC").trim();
  if (!text) return "cancelled";

  cancelSpeech();
  const requestId = speechRequestId;

  if (isAudioMuted()) return "cancelled";
  const approved = approvedSpeechClip(text, language, options?.exerciseId);
  if (approved) {
    const result = await playApprovedSpeech(approved.url, approved.manifest);
    return requestId === speechRequestId ? result : 'cancelled';
  }
  if (!("speechSynthesis" in window)) return "unavailable";

  // Ensure voices are loaded
  await loadVoices(language, text);
  if (requestId !== speechRequestId || isAudioMuted()) return "cancelled";

  const voice = getBestVoice(language, text);
  if (!voice) {
    // Inform about the missing voice without intercepting the game keyboard.
    // This passive notice has no action button; it remains visible and announced.
    toast.info(MISSING_VOICE[language], {
      id: "speech-voice-unavailable",
      style: { pointerEvents: "none" },
    });
    return "unavailable";
  }

  return new Promise<SpeechResult>((resolve) => {
    const finish = (result: SpeechResult) => {
      if (finishActiveSpeech === finish) finishActiveSpeech = undefined;
      resolve(result);
    };
    finishActiveSpeech = finish;
    const startVoice = (selectedVoice: SpeechSynthesisVoice, retried = false) => {
    const utterance = new SpeechSynthesisUtterance(/^\p{Lu}$/u.test(text.trim()) ? text.trim().toLocaleLowerCase(selectedVoice.lang || undefined) : text);
    let started = false;
    utterance.onstart = () => { started = true; };
    utterance.voice = selectedVoice;
    utterance.lang = selectedVoice.lang;
    utterance.rate = options?.rate ?? 0.85;
    utterance.pitch = options?.pitch ?? 1;
    utterance.volume = options?.volume ?? 1;

    utterance.onend = () => finish("spoken");
    utterance.onerror = (event) => {
      if (requestId !== speechRequestId || isAudioMuted()) { finish("cancelled"); return; }
      // Retry once with another matching voice only if no speech has begun.
      if (!started && !retried && ["network", "voice-unavailable", "synthesis-unavailable", "synthesis-failed"].includes(event.error)) {
        const fallback = getBestVoice(language, text, [selectedVoice]);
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
