import type { ContentLanguage } from "./validation";
import type { SoundPlayRound } from "./swedishSoundPlayWords";
import { soundPlayWords } from "./swedishSoundPlayWords";
import { chineseSentenceSource, chineseSyllableSource } from "./chineseListeningPath";

type RevealCopy = { after: string; correct: string; word: string; words: string; part: string; parts: string };

// The number and label belong to the spoken exercise, not the UI language.
const copy: Record<ContentLanguage, RevealCopy> = {
  sv: { after: "Efter 3 fel", correct: "Rätt svar", word: "ord", words: "ord", part: "stavelse", parts: "stavelser" },
  en: { after: "After 3 errors", correct: "Correct answer", word: "word", words: "words", part: "syllable", parts: "syllables" },
  fi: { after: "Kolmen virheen jälkeen", correct: "Oikea vastaus", word: "sana", words: "sanaa", part: "tavu", parts: "tavua" },
  nb: { after: "Etter 3 feil", correct: "Riktig svar", word: "ord", words: "ord", part: "stavelse", parts: "stavelser" },
  da: { after: "Efter 3 fejl", correct: "Rigtigt svar", word: "ord", words: "ord", part: "stavelse", parts: "stavelser" },
  es: { after: "Después de 3 errores", correct: "Respuesta correcta", word: "palabra", words: "palabras", part: "sílaba", parts: "sílabas" },
  fr: { after: "Après 3 erreurs", correct: "Bonne réponse", word: "mot", words: "mots", part: "syllabe", parts: "syllabes" },
  de: { after: "Nach 3 Fehlern", correct: "Richtige Antwort", word: "Wort", words: "Wörter", part: "Silbe", parts: "Silben" },
  sr: { after: "После 3 грешке", correct: "Тачан одговор", word: "реч", words: "речи", part: "слог", parts: "слога" },
  "zh-Hans": { after: "答错 3 次后", correct: "正确答案", word: "个词", words: "个词", part: "个音节", parts: "个音节" },
  ja: { after: "3回まちがえたら", correct: "正しいこたえ", word: "語", words: "語", part: "拍", parts: "拍" },
  ko: { after: "3번 틀린 뒤", correct: "정답", word: "어절", words: "어절", part: "음절", parts: "음절" },
};

export function soundTapReveal(round: SoundPlayRound, language: ContentLanguage) {
  const count = round[3]?.taps;
  if (count === undefined || count < 1) return null;
  const words = round[3]?.unit === "ord" || round[3]?.unit === "words";
  const text = round[0].replace(/[.!?。！？]+\s*$/u, "").trim();
  const locale = copy[language];
  let parts: string[] = [];

  if (words && language === "zh-Hans") {
    // Mandarin uses authored spoken words; splitting Hanzi or whitespace changes the answer.
    const record = chineseSentenceSource.find(item => item.text === text && item.count === count);
    parts = record ? [...record.words] : [];
  } else if (words) {
    // For space-delimited banks, only show dividers when they match the actual answer count.
    const separated = text.split(/\s+/u).filter(Boolean);
    if (separated.length === count) parts = separated;
  } else if (language === "zh-Hans") {
    const record = chineseSyllableSource.find(item => item.word === text && item.count === count);
    parts = record ? [...record.units] : [];
  } else {
    // A sound-unit break must come from an authored source, never letter count.
    const segments = round[3]?.spokenSegments;
    if (segments?.length === count && segments.join("").replace(/\s/gu, "") === text.replace(/\s/gu, "")) {
      parts = [...segments];
    } else if (language === "sv") {
      const reviewed = soundPlayWords.find(([word, , divisions]) =>
        word === text.toLowerCase() && divisions?.split("|").length === count &&
        divisions.replace(/\|/gu, "") === word);
      if (reviewed?.[2]) parts = reviewed[2].split("|");
    }
  }

  // Never invent syllable or word breaks when the authored source lacks them.
  const exactBreaks = parts.length === count;
  if (!exactBreaks) parts = [text];
  const noun = words ? (count === 1 ? locale.word : locale.words) : (count === 1 ? locale.part : locale.parts);
  return {
    parts, exactBreaks,
    countLabel: String(count) + " " + noun,
    afterLabel: locale.after, correctLabel: locale.correct,
    spokenText: text,
  };
}
