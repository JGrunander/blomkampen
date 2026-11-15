import type { ContentLanguage } from "./validation";

// Bornholmslek only: the on-demand listening control for both oral challenges.
// This does NOT constitute acceptance of a real TTS voice, picture or device.
export const soundChallengeVoiceCopy: Record<ContentLanguage, { button: string; prompt: string }> = {
  sv: { button: "Hör", prompt: "Hör orden och frågan" },
  en: { button: "Listen", prompt: "Hear the words and the question" },
  fi: { button: "Kuuntele", prompt: "Kuuntele sanat ja kysymys" },
  nb: { button: "Hør", prompt: "Hør ordene og spørsmålet" },
  da: { button: "Hør", prompt: "Hør ordene og spørgsmålet" },
  de: { button: "Hören", prompt: "Wörter und Frage anhören" },
  es: { button: "Escuchar", prompt: "Escuchar las palabras y la pregunta" },
  fr: { button: "Écouter", prompt: "Écouter les mots et la question" },
  sr: { button: "Слушај", prompt: "Послушај речи и питање" },
  "zh-Hans": { button: "听", prompt: "听词语和问题" },
  ja: { button: "きく", prompt: "ことばとしつもんをきく" },
  ko: { button: "듣기", prompt: "낱말과 질문 듣기" },
};
