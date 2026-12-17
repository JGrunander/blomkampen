import { describe, it, expect } from "vitest";
import manifest from "../content/beginnerEnglishHardCandidate.json";
import { reviewedEnglishBeginnerBanks } from "../content/beginnerEnglishReviewed";
import { assertCandidate, beginnerRoundLetters, beginnerRevealedPositions, beginnerPrefilledIndex, type BeginnerRound } from "../content/beginnerThreeLevelPolicy";
import { activeBeginnerLevels, newBeginnerSession, beginnerAdvance, beginnerCurrent } from "../content/beginnerSession";

describe("English Hard candidate (not active)", () => {
  const hard: BeginnerRound[] = manifest.rows.map(row => ({
    word: row.word, clue: row.clue, spokenAnswer: row.spokenAnswer,
    incorrectKeys: [row.legacyIncorrectKeys[0], row.legacyIncorrectKeys[1]],
    level: "hard", prefilledFirst: false,
  }));
  it("preserves 50 existing Hard IDs, 150 distinct targets across levels, and all activation holds", () => {
    expect(hard).toHaveLength(50);
    expect(new Set(manifest.rows.map(row => row.sourceId)).size).toBe(50);
    expect(new Set([...reviewedEnglishBeginnerBanks.easy, ...reviewedEnglishBeginnerBanks.medium, ...hard].map(row => row.word)).size).toBe(150);
    manifest.rows.forEach((row, i) => {
      expect(row.id).toBe("beginner.en.hard." + row.word.toLowerCase());
      expect(row.activationApproved).toBe(false);
      expect(row.word).toMatch(/^[A-Z]{3}$/);
      expect(row.clue.toUpperCase()).not.toContain(row.word);
      expect(row.spokenAnswer).toBe(row.word.toLowerCase());
      assertCandidate(hard[i]);
    });
    expect(reviewedEnglishBeginnerBanks.hard).toHaveLength(0);
    expect(activeBeginnerLevels(reviewedEnglishBeginnerBanks)).toEqual(["easy", "medium"]);
  });
  it("retains contextual pronunciation checks rather than silently approving homographs", () => {
    for (const word of ["BOW", "ROW", "CAN"]) {
      expect(manifest.rows.find(row => row.word === word)?.contextSpeechTest).toBeTruthy();
    }
    for (const word of ["AXE", "WHO"]) {
      expect(manifest.rows.find(row => row.word === word)?.remainingChecks.length).toBeGreaterThan(3);
    }
  });
  it("tests actual Hard source on the new random five-tile rule with no prefill", () => {
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    expect(beginnerPrefilledIndex("hard")).toBeUndefined();
    for (const round of hard) {
      expect(beginnerRevealedPositions(round.word, [])).toEqual(new Set());
      for (const value of [0, 0.125, 0.5, 0.999999]) {
        const tiles = beginnerRoundLetters(round.word, alphabet, () => value);
        expect(tiles.slice(0, 3)).toEqual(Array.from(round.word));
        expect(tiles).toHaveLength(5);
        expect(new Set(tiles.slice(3)).size).toBe(2);
        expect(tiles.slice(3).every(key => alphabet.includes(key) && !round.word.includes(key))).toBe(true);
        expect(beginnerRevealedPositions(round.word, tiles.slice(0, 3)).size).toBe(3);
      }
    }
  });
  it("can exercise the complete staged bank without activating it in the application", () => {
    const banks = { ...reviewedEnglishBeginnerBanks, hard };
    let session = newBeginnerSession(banks, () => 0.17);
    const seen = new Set<string>();
    for (let i = 0; i < 50; i++) {
      session = beginnerAdvance(session, banks, "hard", () => 0.17);
      seen.add(beginnerCurrent(session, banks).word);
    }
    expect(seen.size).toBe(50);
    expect(reviewedEnglishBeginnerBanks.hard).toHaveLength(0);
  });
});
