/** Isländska Bornholmslekens oaktiverade muntliga källbank.
 * Aktivera INTE via vanliga ordspelets ContentLanguage före säker separat registrering.
 * Talad is-IS, verklig webbläsare och iPad är inte godkända.
 */
import type { SoundPlayRound } from "./swedishSoundPlayWords";
import source from "./soundPlay/is-source.json";

export const icelandicOralSource = source;
export function icelandicSentenceRounds(): SoundPlayRound[] {
  return source.sentences.map(({text,count}) => [
    text, String(count), [], { taps:count, unit:"words", stage:"sentence" },
  ]);
}
export function icelandicSyllableRounds(): SoundPlayRound[] {
  return source.syllables.map(({word,count}) => [
    word, String(count), [], { taps:count, unit:"syllables", stage:"syllables" },
  ]);
}
