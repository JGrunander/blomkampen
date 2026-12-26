import additions from "./englishSoundPlayAdditions.json";
import type { SoundPlayRound } from "./swedishSoundPlayWords";

/**
 * Reviewed English exercises with their own answer choices. New ones are added in
 * englishSoundPlayAdditions.json; the earlier banks and their reviews stay unchanged.
 */
// Filled by scripts/exercise-intake.cjs when the first such package has been reviewed.
const later: { onset?: unknown; compounds?: unknown } = additions as object;
const capital = (word: string) => word[0].toUpperCase() + word.slice(1);
const id = (kind: string, index: number) => `en-${kind}-added-${String(index + 1).padStart(3, "0")}`;
const removePart = (additions.removePart as string[][]).map(([compound, removed, answer, first, second], i): SoundPlayRound => [
  "Take away a part", answer, [answer, first, second],
  { stage: "removePart", oralTaskId: id("remove-part", i), compoundWord: compound, removedPart: removed,
    answerExplanation: `Take ${removed} away from ${compound}. The word left is ${answer}.` },
]);
const oddOnset = (additions.oddOnset as string[][]).map(([first, second, odd, same, different], i): SoundPlayRound => [
  "Which word begins with a different sound?", odd, [first, second, odd],
  { stage: "oddOnset", oralTaskId: id("odd-onset", i),
    answerExplanation: same ? `${capital(first)} and ${second} begin with the ${same} sound. ${capital(odd)} begins with the ${different} sound.`
      : `${capital(first)} and ${second} begin with the same sound. ${capital(odd)} begins with a different sound.` },
]);
const counted = (rows: unknown, stage: "sentence" | "syllables") => (rows as [string, string[]][]).map(([text, parts]): SoundPlayRound =>
  [text + ".", String(parts.length), [], { taps: parts.length, unit: stage === "sentence" ? "words" : "syllables", stage }]);
const choices = (rows: unknown, question: (cue: string) => string, stage: "rhyme" | "ending" | "onset") =>
  (rows as [string, string, string[], string?][]).map(([cue, answer, options]): SoundPlayRound => [question(cue), answer, options, { stage }]);

export const englishAddedRounds: Partial<Record<string, SoundPlayRound[]>> = {
  removePart, oddOnset,
  sentence: counted(additions.sentences, "sentence"),
  syllables: counted(additions.syllables, "syllables"),
  rhyme: choices(additions.rhyme, cue => `What rhymes with ${cue}?`, "rhyme"),
  ending: choices(additions.ending, cue => `Which word ends with the same sound as ${cue}?`, "ending"),
  onset: choices(later.onset ?? [], cue => `Which word starts with the same sound as ${cue}?`, "onset"),
  compounds: ((later.compounds ?? []) as string[][]).map(([first, second, answer, other, third]): SoundPlayRound =>
    [`What word do you get when you put ${first} and ${second} together?`, answer, [answer, other, third], { stage: "compounds" }]),
};
const added = new Set(Object.values(englishAddedRounds).flatMap(rounds => rounds ?? []));
export const isEnglishAddedRound = (round: SoundPlayRound) => added.has(round);
export const addedEnglishRounds = (mode: string): SoundPlayRound[] => englishAddedRounds[mode] ?? [];
