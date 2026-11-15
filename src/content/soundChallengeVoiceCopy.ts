import type { ContentLanguage } from "./validation";

// Bornholmslek only: the on-demand listening control for both oral challenges.
// This does NOT constitute acceptance of a real TTS voice, picture or device.
export const soundChallengeVoiceCopy: Record<ContentLanguage, { button: string; prompt: string; picture: string; playPicture: string; retry: string }> = {
  sv: { button: "Hör", prompt: "Hör orden och frågan", picture: "Bild", playPicture: "Spela upp bild", retry: "Försök igen" },
  en: { button: "Listen", prompt: "Hear the words and the question", picture: "Picture", playPicture: "Play picture", retry: "Try again" },
  fi: { button: "Kuuntele", prompt: "Kuuntele sanat ja kysymys", picture: "Kuva", playPicture: "Kuuntele kuva", retry: "Yritä uudelleen" },
  nb: { button: "Hør", prompt: "Hør ordene og spørsmålet", picture: "Bilde", playPicture: "Spill av bilde", retry: "Prøv igjen" },
  da: { button: "Hør", prompt: "Hør ordene og spørgsmålet", picture: "Billede", playPicture: "Afspil billede", retry: "Prøv igen" },
  de: { button: "Hören", prompt: "Wörter und Frage anhören", picture: "Bild", playPicture: "Bild anhören", retry: "Versuch es noch einmal" },
  es: { button: "Escuchar", prompt: "Escuchar las palabras y la pregunta", picture: "Imagen", playPicture: "Escuchar imagen", retry: "Inténtalo otra vez" },
  fr: { button: "Écouter", prompt: "Écouter les mots et la question", picture: "Image", playPicture: "Écouter l’image", retry: "Réessaie" },
  sr: { button: "Слушај", prompt: "Послушај речи и питање", picture: "Слика", playPicture: "Послушај слику", retry: "Покушај поново" },
  "zh-Hans": { button: "听", prompt: "听词语和问题", picture: "图片", playPicture: "播放图片", retry: "再试一次" },
  ja: { button: "きく", prompt: "ことばとしつもんをきく", picture: "え", playPicture: "えをきく", retry: "もう一度ためそう" },
  ko: { button: "듣기", prompt: "낱말과 질문 듣기", picture: "그림", playPicture: "그림 듣기", retry: "다시 해 보세요" },
};

// Numbered, answer-neutral accessibility names avoid revealing the word
// before the child has solved the oral question.
export function soundChallengePictureLabel(language: ContentLanguage, index: number, action: "picture" | "playPicture"): string {
  if (!Number.isInteger(index) || index < 0 || index > 2) throw new RangeError("Expected one of three picture positions");
  return `${soundChallengeVoiceCopy[language][action]} ${index + 1}`;
}
