import manifest from "./beginnerEnglishReviewed.json";
import mediumManifest from "./beginnerEnglishMediumReviewed.json";
import { beginnerEnglishDraft } from "./beginnerEnglishDraft";
import { assertCandidate, type BeginnerRound, type BeginnerLevel } from "./beginnerThreeLevelPolicy";
import type { BeginnerBanks } from "./beginnerSession";
export const beginnerEnglishTaskId = (word: string, level: BeginnerLevel = "easy") => "beginner.en." + level + "." + word.normalize("NFC").toLocaleLowerCase("en");
export const reviewedEnglishBeginnerIds = manifest.rows.map(row => row.id);
export const reviewedEnglishBeginnerWords: readonly BeginnerRound[] = manifest.rows.map(row => {
  if (row.id !== beginnerEnglishTaskId(row.word) || row.level !== "easy" || !/^[A-Z]{3}$/.test(row.word) ||
      row.incorrectKeys.length !== 2 || row.incorrectKeys.some(key => !/^[A-Z]$/.test(key))) {
    throw new Error("Invalid reviewed English beginner row: " + row.id);
  }
  const round: BeginnerRound = { word: row.word, clue: row.clue, incorrectKeys: [row.incorrectKeys[0], row.incorrectKeys[1]], level: "easy", prefilledFirst: true };
  assertCandidate(round);
  if (round.clue.toUpperCase().includes(round.word)) throw new Error("English beginner clue exposes answer: " + row.id);
  return round;
});
if (reviewedEnglishBeginnerWords.length !== 50 || new Set(reviewedEnglishBeginnerIds).size !== 50 ||
    new Set(reviewedEnglishBeginnerWords.map(row => row.word)).size !== 50 ||
    JSON.stringify(reviewedEnglishBeginnerWords.map(row => row.word)) !== JSON.stringify(beginnerEnglishDraft.map(row => row.word))) {
  throw new Error("Reviewed English Easy bank must preserve the exact existing 50-word source");
}
const englishRoundsByWord = new Map(reviewedEnglishBeginnerWords.map(round => [round.word, round]));
export function reviewedEnglishBeginnerRound(word: string): BeginnerRound {
  const round = englishRoundsByWord.get(word);
  if (!round) throw new Error("Unknown reviewed English beginner word: " + word);
  return round;
}

/** Medium is a separately reviewed manifest; never change the legacy Easy API. */
export const reviewedEnglishMediumIds = mediumManifest.rows.map(row => row.id);
export const reviewedEnglishMediumWords: readonly BeginnerRound[] = mediumManifest.rows.map(row => {
  if (row.id !== beginnerEnglishTaskId(row.word, "medium") || row.level !== "medium" || row.prefilledFirst ||
      !/^[A-Z]{3}$/.test(row.word) || row.incorrectKeys.length !== 2 ||
      row.incorrectKeys.some(key => !/^[A-Z]$/.test(key)) ||
      row.spokenAnswer !== row.word.toLocaleLowerCase("en") || !row.contrastReview.trim() ||
      row.reviewStatus !== "ai-reviewed-integration-candidate" || !row.evidence.length ||
      !row.pronunciation["en-US"] || !row.pronunciation["en-GB"] || !row.pronunciation["en-AU"]) {
    throw new Error("Invalid reviewed English Medium beginner row: " + row.id);
  }
  const round: BeginnerRound = { word: row.word, clue: row.clue, incorrectKeys: [row.incorrectKeys[0], row.incorrectKeys[1]], level: "medium", prefilledFirst: false, spokenAnswer: row.spokenAnswer };
  assertCandidate(round);
  if (round.clue.toUpperCase().includes(round.word)) throw new Error("English Medium clue exposes answer: " + row.id);
  return round;
});
if (reviewedEnglishMediumWords.length !== 50 || new Set(reviewedEnglishMediumIds).size !== 50 ||
    new Set(reviewedEnglishMediumWords.map(row => row.word)).size !== 50) {
  throw new Error("Reviewed English Medium must have 50 unique targets");
}
export const reviewedEnglishBeginnerBanks: BeginnerBanks = { easy: reviewedEnglishBeginnerWords, medium: reviewedEnglishMediumWords, hard: [] };
