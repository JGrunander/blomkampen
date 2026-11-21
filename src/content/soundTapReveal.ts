import type { ContentLanguage } from "./validation";
import type { SoundPlayRound } from "./swedishSoundPlayWords";
import { tapSegmentsFromSource } from "./soundTapSegments";

type RevealCopy = { after: string; correct: string; word: string; words: string; part: string; parts: string };
const copy: Record<ContentLanguage, RevealCopy> = {
  sv: {after:"Efter 2 fel",correct:"Rätt svar",word:"ord",words:"ord",part:"stavelse",parts:"stavelser"},
  en: {after:"After 2 mistakes",correct:"Correct answer",word:"word",words:"words",part:"syllable",parts:"syllables"},
  fi: {after:"Kahden virheen jälkeen",correct:"Oikea vastaus",word:"sana",words:"sanaa",part:"tavu",parts:"tavua"},
  nb: {after:"Etter 2 feil",correct:"Riktig svar",word:"ord",words:"ord",part:"stavelse",parts:"stavelser"},
  da: {after:"Efter 2 fejl",correct:"Rigtigt svar",word:"ord",words:"ord",part:"stavelse",parts:"stavelser"},
  es: {after:"Después de 2 errores",correct:"Respuesta correcta",word:"palabra",words:"palabras",part:"sílaba",parts:"sílabas"},
  fr: {after:"Après 2 erreurs",correct:"Bonne réponse",word:"mot",words:"mots",part:"syllabe",parts:"syllabes"},
  de: {after:"Nach 2 Fehlern",correct:"Richtige Antwort",word:"Wort",words:"Wörter",part:"Silbe",parts:"Silben"},
  sr: {after:"После 2 грешке",correct:"Тачан одговор",word:"реч",words:"речи",part:"слог",parts:"слога"},
  "zh-Hans": {after:"答错 2 次后",correct:"正确答案",word:"个词",words:"个词",part:"个音节",parts:"个音节"},
  ja: {after:"2回まちがえたら",correct:"正しいこたえ",word:"語",words:"語",part:"拍",parts:"拍"},
  ko: {after:"2번 틀린 뒤",correct:"정답",word:"어절",words:"어절",part:"음절",parts:"음절"},
};

export function soundTapReveal(round: SoundPlayRound, language: ContentLanguage) {
  const count = round[3]?.taps;
  if (count === undefined || count < 1) return null;
  const words = round[3]?.unit === "ord" || round[3]?.unit === "words";
  const text = round[0].normalize("NFC").replace(/[.!?。！？]+\s*$/u, "").trim();
  const locale = copy[language];
  let parts = [...(tapSegmentsFromSource(language,round) ?? [])];
  // Future rounds can carry individually authored oral boundaries.
  // Only accept them when the entire spoken text is reconstructed exactly.
  const ownParts=round[3]?.spokenSegments;
  const glue=words && language!=="zh-Hans" ? " " : "";
  if(parts.length===0 && ownParts?.length===count && ownParts.every(Boolean) &&
     ownParts.join(glue).normalize("NFC")===text) parts=[...ownParts];
  // Keep existing checked fallback for locales without a full source map.
  // The 132 Swedish sentences now have an exact source bank: do not color
  // arbitrary unsourced Swedish phrases by guessing from whitespace alone.
  if(parts.length===0 && words && language!=="zh-Hans" && language!=="sv") {
    const separated=text.split(/\s+/u).filter(Boolean);
    if (separated.length===count && separated.join(" ")===text.replace(/\s+/gu," ")) parts=separated;
  }
  const exactBreaks=parts.length===count;
  if(!exactBreaks)parts=[text];
  // Serbian counts inflect: 1 слог, 2–4 слога, 5+ слогова;
  // 11–14 always use слогова, 21/22 use the final digit.
  const lastTwo=count%100, lastOne=count%10;
  const serbianSyllables=lastTwo>=11 && lastTwo<=14 ? "слогова"
    : lastOne===1 ? "слог"
    : lastOne>=2 && lastOne<=4 ? "слога" : "слогова";
  const noun=!words && language==="sr" ? serbianSyllables
    : words?(count===1?locale.word:locale.words):(count===1?locale.part:locale.parts);
  const countLabel=language==="zh-Hans" || language==="ja"
    ? String(count)+noun : String(count)+" "+noun;
  return {
    parts,exactBreaks,countLabel,afterLabel:locale.after,correctLabel:locale.correct,spokenText:text,
  };
}
