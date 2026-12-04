import type { ContentLanguage } from "./validation";

// Bornholmslek only: the on-demand listening control for both oral challenges.
// This does NOT constitute acceptance of a real TTS voice, picture or device.
export const soundChallengeVoiceCopy: Record<ContentLanguage, { button: string; prompt: string; picture: string; playPicture: string; retry: string; muted: string; failed: string }> = {
  sv: { button: "Hör", prompt: "Hör orden och frågan", picture: "Bild", playPicture: "Spela upp bild", retry: "Försök igen", muted: "Slå på ljudet och tryck på Hör igen.", failed: "Frågan kunde inte läsas upp. Kontrollera rösten och tryck på Hör igen." },
  en: { button: "Listen", prompt: "Hear the words and the question", picture: "Picture", playPicture: "Play picture", retry: "Try again", muted: "Turn on sound, then press Listen again.", failed: "The question could not be spoken. Check the voice and press Listen again." },
  fi: { button: "Kuuntele", prompt: "Kuuntele sanat ja kysymys", picture: "Kuva", playPicture: "Kuuntele kuva", retry: "Yritä uudelleen", muted: "Laita ääni päälle ja paina Kuuntele uudelleen.", failed: "Kysymystä ei voitu lukea ääneen. Tarkista suomenkielinen ääni ja paina Kuuntele uudelleen." },
  nb: { button: "Hør", prompt: "Hør ordene og spørsmålet", picture: "Bilde", playPicture: "Spill av bilde", retry: "Prøv igjen", muted: "Slå på lyden og trykk Hør igjen.", failed: "Spørsmålet kunne ikke leses opp. Kontroller den norske stemmen og trykk Hør igjen." },
  da: { button: "Hør", prompt: "Hør ordene og spørgsmålet", picture: "Billede", playPicture: "Afspil billede", retry: "Prøv igen", muted: "Slå lyden til, og tryk på Hør igen.", failed: "Spørgsmålet kunne ikke læses højt. Kontrollér den danske stemme, og tryk på Hør igen." },
  de: { button: "Hören", prompt: "Wörter und Frage anhören", picture: "Bild", playPicture: "Bild anhören", retry: "Versuch es noch einmal", muted: "Schalte den Ton ein und drücke erneut auf Hören.", failed: "Die Frage konnte nicht vorgelesen werden. Prüfe die deutsche Stimme und drücke erneut auf Hören." },
  es: { button: "Escuchar", prompt: "Escuchar las palabras y la pregunta", picture: "Imagen", playPicture: "Escuchar imagen", retry: "Inténtalo otra vez", muted: "Activa el sonido y pulsa Escuchar otra vez.", failed: "No se pudo leer la pregunta. Comprueba la voz en español y pulsa Escuchar de nuevo." },
  fr: { button: "Écouter", prompt: "Écouter les mots et la question", picture: "Image", playPicture: "Écouter l’image", retry: "Réessaie", muted: "Active le son et appuie à nouveau sur Écouter.", failed: "La question n’a pas pu être lue. Vérifie la voix française et appuie sur Écouter." },
  sr: { button: "Слушај", prompt: "Послушај речи и питање", picture: "Слика", playPicture: "Послушај слику", retry: "Покушај поново", muted: "Укључи звук и поново притисни Слушај.", failed: "Питање није могло да се прочита наглас. Провери српски глас и притисни Слушај поново." },
  "zh-Hans": { button: "听", prompt: "听词语和问题", picture: "图片", playPicture: "播放图片", retry: "再试一次", muted: "请打开声音，然后再按“听”。", failed: "无法朗读问题。请检查中文语音，然后再按“听”。" },
  ja: { button: "きく", prompt: "ことばとしつもんをきく", picture: "え", playPicture: "えをきく", retry: "もう一度ためそう", muted: "音をオンにして、もう一度「きく」を押してください。", failed: "しつもんを読み上げられませんでした。日本語の音声を確認して、もう一度「きく」を押してください。" },
  ko: { button: "듣기", prompt: "낱말과 질문 듣기", picture: "그림", playPicture: "그림 듣기", retry: "다시 해 보세요", muted: "소리를 켜고 듣기 버튼을 다시 눌러 주세요.", failed: "질문을 읽어 줄 수 없어요. 한국어 음성을 확인하고 듣기 버튼을 다시 눌러 주세요." },
};

// Numbered, answer-neutral accessibility names avoid revealing the word
// before the child has solved the oral question.
export function soundChallengePictureLabel(language: ContentLanguage, index: number, action: "picture" | "playPicture"): string {
  if (!Number.isInteger(index) || index < 0 || index > 2) throw new RangeError("Expected one of three picture positions");
  return `${soundChallengeVoiceCopy[language][action]} ${index + 1}`;
}
