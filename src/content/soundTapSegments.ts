/** Bornholmslek: explicitly authored visual count segments. These are source
 * spellings, not evidence that the device's synthesized voice was reviewed.
 * Never guess mora/stavelse breaks using letters or a generic algorithm.
 */
import type { ContentLanguage } from "./validation";
import type { SoundPlayRound } from "./swedishSoundPlayWords";
import { norwegianSentenceSource, norwegianSyllableSource } from "./norwegianListeningPath";
import { frenchSentenceSource, frenchSyllableSource } from "./frenchListeningPath";
import { germanSentenceSource, germanSyllableSource } from "./germanListeningPath";
import englishSource from "./englishListeningPath.json";
import { additionalEnglishSentences, additionalEnglishSyllables } from "./englishListeningExpansion20261112";
import { danishSentenceSource, danishSyllableSource } from "./danishListeningPath";
import { spanishSentenceSource, spanishSyllableSource } from "./spanishListeningPath";
import { serbianSentenceSource, serbianSyllableSource } from "./serbianListeningPath";
import { chineseSentenceSource, chineseSyllableSource } from "./chineseListeningPath";
import { japaneseMoraSource } from "./japaneseListeningPath";
import { koreanEojeolSource } from "./koreanSentenceListening";
import { koreanSyllableSource } from "./koreanListeningPath";
import { swedishSentenceCounts, swedishSyllableCounts } from "./swedishListeningPath";
import { additionalSwedishSentences, additionalSwedishSyllables } from "./swedishListeningExpansion20261112";
import { swedishCountingExpansion } from "./swedishCountingExpansion";
import finnishSource from "./finnishListeningPath.json";

const normalized = (s: string) => s.normalize("NFC").trim().replace(/[.!?。！？]+\s*$/u, "").replace(/\s+/gu, " ");
type SourceEntry = { text: string; parts: readonly string[] };
const mapOf = (source: readonly SourceEntry[]) =>
  new Map(source.map(row => [normalized(row.text), row.parts]));
// The English JSON bank contains [spoken text, count, authored segments] tuples.
// Inspect unknown JSON tuples rather than assuming every row has a valid source split.
function fromEnglishJson(rows: unknown): SourceEntry[] {
 if(!Array.isArray(rows))return [];
 return rows.flatMap((row: unknown)=>{
   if(!Array.isArray(row) || typeof row[0]!=="string" || !Array.isArray(row[2])
      || !row[2].every((part: unknown)=>typeof part==="string"))return [];
   return [{text:row[0] as string,parts:row[2] as string[]}];
 });
}
type Segments = { words: Map<string, readonly string[]>; beats: Map<string, readonly string[]> };
const banks: Partial<Record<ContentLanguage, Segments>> = {
  en: {
    words:mapOf([...fromEnglishJson(englishSource.sentences),...additionalEnglishSentences.map(([text, , parts])=>({text,parts}))]),
    beats:mapOf([...fromEnglishJson(englishSource.syllables),...additionalEnglishSyllables.map(([text, , parts])=>({text,parts}))]),
  },
  fr: {
    words:mapOf(frenchSentenceSource.map(r=>({text:r.text,parts:r.words}))),
    beats:mapOf(frenchSyllableSource.map(r=>({text:r.word,parts:r.segments}))),
  },
  de: {
    words:mapOf(germanSentenceSource.map(r=>({text:r.text,parts:r.words}))),
    beats:mapOf(germanSyllableSource.map(r=>({text:r.word,parts:r.segments}))),
  },
  nb: {
    words: mapOf(norwegianSentenceSource.map(r => ({text:r.text,parts:r.words}))),
    beats: mapOf(norwegianSyllableSource.map(r => ({text:r.word,parts:r.segments}))),
  },
  da: {
    words: mapOf(danishSentenceSource.map(r => ({text:r.text,parts:r.words}))),
    beats: mapOf(danishSyllableSource.map(r => ({text:r.word,parts:r.segments}))),
  },
  es: {
    words: mapOf(spanishSentenceSource.map(r => ({text:r.text,parts:r.words}))),
    beats: mapOf(spanishSyllableSource.map(r => ({text:r.word,parts:r.segments}))),
  },
  sr: {
    words: mapOf(serbianSentenceSource.map(r => ({text:r.text,parts:r.words}))),
    beats: mapOf(serbianSyllableSource.map(r => ({text:r.word,parts:r.segments}))),
  },
  "zh-Hans": {
    words: mapOf(chineseSentenceSource.map(r => ({text:r.text,parts:r.words}))),
    beats: mapOf(chineseSyllableSource.map(r => ({text:r.word,parts:r.units}))),
  },
  ja: {
    words: new Map(),
    beats: mapOf(japaneseMoraSource.map(r => ({text:r.word,parts:r.moras}))),
  },
  ko: {
    words: mapOf(koreanEojeolSource.map(([text,parts])=>({text,parts}))),
    beats: mapOf(koreanSyllableSource.map(([text,parts])=>({text,parts}))),
  },
  fi: {
    words: new Map(),
    beats: mapOf(finnishSource.syllables.map(r=>({text:r.word,parts:r.segments}))),
  },
};

// Provisional explicitly authored Swedish clap divisions for the original
// eighty rounds, in the exact source order. A full native phonology/TTS audit
// remains open; do not mark these as voice-verified.
const originalSvSplits = [
"sol","ba|nan","e|le|fant","kro|ko|di|ler",
"mus","ka|nin","a|pel|sin","e|le|fan|ter",
"bil","ra|ket","po|ta|tis","pa|pe|go|ja",
"sko","a|pa","to|ma|ter","mo|tor|cy|kel",
"katt","lam|pa","e|kor|re","nyck|el|pi|ga",
"hus","pen|na","kro|ko|dil","he|li|kop|ter",
"stol","trum|ma","tul|pa|ner","vat|ten|me|lon",
"fisk","spa|de","bal|long|er","a|vo|ka|do",
"räv","klock|a","nyck|el|ring","lo|ko|mo|tiv",
"glas","kud|de","ka|me|ra","sa|la|man|der",
"träd","jack|a","pa|ra|ply","ter|mo|me|ter",
"snö","mös|sa","te|le|fon","po|ta|ti|sen",
"bro","gur|ka","pap|ri|ka","a|pel|si|ner",
"moln","mo|rot","pe|li|kan","as|tro|nau|ter",
"sked","sni|gel","a|na|nas","a|po|te|ket",
"skål","an|ka","bad|byx|or","tul|pa|ner|na",
"hand","flu|ga","jord|gub|be","ka|ni|ner|na",
"fot","my|ra","skol|väs|ka","me|lo|di|er",
"gren","sof|fa","sköld|pad|da","bal|long|er|na",
"tå","cy|kel","kas|tan|jer","to|ma|ter|na",
] as const;
const svBeats = mapOf(swedishSyllableCounts.flatMap(([text,count],i)=>{
 const parts=originalSvSplits[i]?.split("|");
 return parts && parts.length===count && parts.join("")===text ? [{text,parts}] : [];
}));
for (const [text,count,syllables] of additionalSwedishSyllables) {
 const parts=syllables.split("|");
 if (parts.length===count && parts.join("")===text) svBeats.set(normalized(text),parts);
}
const svWords = mapOf([...swedishSentenceCounts, ...additionalSwedishSentences].flatMap(([text, count]) => {
  const parts = text.split(" ");
  return parts.length === count && parts.every(Boolean) ? [{ text, parts }] : [];
}));
// These authored boundaries are for the visual answer. The audio should
// still read the original sentence or word without pauses between units.
for (const [mode, bank] of [["sentence", svWords], ["syllables", svBeats]] as const) {
  for (const { spokenText, spokenUnits } of swedishCountingExpansion[mode]) {
    const key = normalized(spokenText);
    if (!bank.has(key)) bank.set(key, spokenUnits);
  }
}
banks.sv = { words: svWords, beats: svBeats };

/** Only returns boundaries when the authored parts reproduce the actual
 * spoken string and the exercise's explicitly authored expected count.
 */
export function tapSegmentsFromSource(language: ContentLanguage, round: SoundPlayRound): readonly string[] | undefined {
 const expected=round[3]?.taps;
 if (!expected) return undefined;
 const words=round[3]?.unit==="ord"||round[3]?.unit==="words";
 const known=(words?banks[language]?.words:banks[language]?.beats)?.get(normalized(round[0]));
 if (!known || known.length!==expected || known.some(part=>!part.trim())) return undefined;
 const glue=words && language!=="zh-Hans" ? " " : "";
 if (normalized(known.join(glue)) !== normalized(round[0])) return undefined;
 return known;
}
