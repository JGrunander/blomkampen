import additions from "./swedishSoundPlayAdditions.json";
import type { SoundPlayRound } from "./swedishSoundPlayWords";

/**
 * Reviewed Swedish exercises with their own answer choices. New ones are added in
 * swedishSoundPlayAdditions.json; the earlier banks and their reviews stay unchanged.
 */
const capital = (word: string) => word[0].toLocaleUpperCase("sv") + word.slice(1);
const id = (kind: string, index: number) => `sv-${kind}-added-${String(index + 1).padStart(3, "0")}`;
const choices = (rows: unknown, question: (cue: string) => string, stage: "rhyme" | "onset" | "ending") =>
  (rows as [string, string, string[]][]).map(([cue, answer, options]): SoundPlayRound => [question(cue), answer, options, { stage }]);
const oddOnset = (additions.oddOnset as string[][]).map(([first, second, odd], i): SoundPlayRound => [
  "Vilket ord börjar annorlunda?", odd, [first, second, odd],
  { stage: "oddOnset", oralTaskId: id("odd-onset", i),
    answerExplanation: `${capital(first)} och ${second} börjar med samma ljud. ${capital(odd)} börjar med ett annat ljud.` },
]);
const removePart = (additions.removePart as string[][]).map(([compound, removed, answer, first, second], i): SoundPlayRound => [
  "Ta bort en del", answer, [answer, first, second],
  { stage: "removePart", oralTaskId: id("remove-part", i), compoundWord: compound, removedPart: removed,
    answerExplanation: `${capital(compound)} utan ${removed} blir ${answer}.` },
]);
const compounds = (additions.compounds as string[][]).map(([first, second, answer, other, third]): SoundPlayRound =>
  [`Vilket ord får du av ${first} och ${second}?`, answer, [answer, other, third], { stage: "compounds" }]);
const syllableBlends = (additions.syllableBlends as [string, string[], string[]][]).map(([answer, segments, options]): SoundPlayRound =>
  ["Sätt ihop stavelserna.", answer, options, { stage: "compounds", blendLevel: segments.length === 2 ? "medium" : "hard",
    spokenSegments: segments, answerExplanation: segments.join(" och ") + " bildar " + answer + "." }]);

const swedishAddedRounds: Partial<Record<string, SoundPlayRound[]>> = {
  oddOnset, removePart, compounds: [...compounds, ...syllableBlends],
  onset: choices(additions.onset, cue => `Vilket ord börjar med samma ljud som ${cue}?`, "onset"),
  rhyme: choices(additions.rhyme, cue => `Vad rimmar på ${cue}?`, "rhyme"),
  ending: choices(additions.ending, cue => `Vilket ord slutar med samma ljud som ${cue}?`, "ending"),
};
const all = Object.values(swedishAddedRounds).flatMap(rounds => rounds ?? []);
const added = new Set(all);
export const isSwedishAddedRound = (round: SoundPlayRound) => added.has(round);
export const addedSwedishRounds = (mode: string): SoundPlayRound[] =>
  mode === "all" || mode === "course" ? all : swedishAddedRounds[mode] ?? [];
