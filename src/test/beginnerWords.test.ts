import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { beginnerChoices, beginnerSwedishWords, beginnerWords } from "@/content/beginnerWords";

import { beginnerEnglishDraft } from "@/content/beginnerEnglishDraft";
import manifest from "@/content/beginnerEnglishReviewed.json";
import { reviewedEnglishBeginnerWords, reviewedEnglishBeginnerIds } from "@/content/beginnerEnglishReviewed";
import { beginnerVisibleKeys, firstLetterRevealed } from "@/content/beginnerThreeLevelPolicy";
const alphabet = Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ");

describe("Blomkampen nybörjare – Swedish source integrity", () => {
  it("has exactly 50 unique, familiar three-letter answers with their own hints", () => {
    expect(beginnerSwedishWords).toHaveLength(50);
    expect(new Set(beginnerSwedishWords.map(item => item.word)).size).toBe(50);
    for (const { word, clue } of beginnerSwedishWords) {
      expect(Array.from(word)).toHaveLength(3);
      expect(new Set(Array.from(word)).size).toBe(3);
      expect(clue.trim().length).toBeGreaterThan(12);
      expect(clue.toUpperCase()).not.toContain(word);
      expect(Array.from(word).every(letter => alphabet.includes(letter))).toBe(true);
    }
  });

  it("offers only 3 answer keys plus two unrelated keys at their ABC positions", () => {
    for (const { word } of beginnerSwedishWords) {
      const choices = beginnerChoices(word, alphabet);
      expect(choices.size).toBe(5);
      for (const letter of word) expect(choices.has(letter)).toBe(true);
      expect([...choices].filter(letter => !word.includes(letter))).toHaveLength(2);
      // ABC keyboard filters visibility, never reorders original alphabet positions.
      expect(alphabet.filter(letter => choices.has(letter))).toHaveLength(5);
    }
  });

  it("keeps exactly five available distinct keys when the alternatives rotate", () => {
    for (const { word } of beginnerSwedishWords) {
      for (const roundIndex of [0, 1, 7, 49]) {
        const choices = beginnerChoices(word, alphabet, roundIndex);
        expect(choices.size).toBe(5);
        expect([...word].every(letter => choices.has(letter))).toBe(true);
      }
    }
  });

  it("rejects duplicate answer letters, to match the original one-key-per-letter ABC layout", () => {
    expect(() => beginnerChoices("APA", alphabet)).toThrow();
    expect(() => beginnerChoices("HU", alphabet)).toThrow();
  });
  it("uses individual clues and rotates the two non-answer keys across rounds", () => {
    expect(new Set(beginnerSwedishWords.map(item => item.clue))).toHaveProperty("size", 50);
    for (const { word } of beginnerSwedishWords) {
      const wrongKeys = [0, 1, 2, 3, 4].map(index =>
        [...beginnerChoices(word, alphabet, index)].filter(letter => !word.includes(letter)).sort().join("")
      );
      expect(new Set(wrongKeys).size).toBeGreaterThan(1);
    }
  });

  it("fails closed if a future language needs symbols not on the original keyboard", () => {
    expect(() => beginnerChoices("SOL", Array.from("ABCDE"))).toThrow(/absent from the keyboard/);
    expect(() => beginnerChoices("猫犬鳥", Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ"))).toThrow(/absent from the keyboard/);
    expect(() => beginnerChoices("SOL", alphabet)).not.toThrow();
  });
});



describe("Reviewed English Easy beginner activation", () => {
  it("preserves all 50 authored source targets and exactly the independent reviewed ID manifest", () => {
    expect(beginnerWords.en).toBe(reviewedEnglishBeginnerWords);
    expect(reviewedEnglishBeginnerWords.map(row => row.word)).toEqual(beginnerEnglishDraft.map(row => row.word));
    expect(reviewedEnglishBeginnerIds).toEqual(manifest.rows.map(row => row.id));
    expect(new Set(reviewedEnglishBeginnerIds).size).toBe(50);
    expect(new Set(reviewedEnglishBeginnerWords.map(row => row.clue)).size).toBe(50);
    for (const row of reviewedEnglishBeginnerWords) {
      expect(row.level).toBe("easy");
      expect([...firstLetterRevealed(row)]).toEqual([row.word[0]]);
      expect(row.clue.toUpperCase()).not.toContain(row.word);
      const keys = [...beginnerVisibleKeys(row)];
      expect(keys).toHaveLength(5);
      expect(keys.every(key => /^[A-Z]$/.test(key))).toBe(true);
      expect(keys.filter(key => !row.word.includes(key))).toEqual([...row.incorrectKeys]);
    }
  });
});


describe("Beginner production verification trigger", () => {
  it("runs the existing live deck probe after bank, queue or policy changes on main", () => {
    const workflow = readFileSync(".github/workflows/sound-play-production.yml", "utf8");
    const push = workflow.match(/^  push:\n([\s\S]*?)(?=^  workflow_dispatch:)/m)?.[1];
    expect(push).toBeDefined();
    expect(push).toMatch(/^    branches: \[main\]$/m);
    expect(push).toMatch(/^    paths:$/m);
    const paths = [...(push ?? "").matchAll(/^      - '([^']+)'$/gm)].map(match => match[1]);
    expect(new Set(paths).size).toBe(paths.length);
    for (const dependency of [
      "src/content/beginnerSwedishReviewed.json",
      "src/content/beginnerEnglishReviewed.json",
      "src/content/beginnerEnglishMediumReviewed.json",
      "src/content/beginnerWords.ts",
      "src/content/beginnerEnglishDraft.ts",
      "src/content/beginnerSwedishReviewed.ts",
      "src/content/beginnerEnglishReviewed.ts",
      "src/content/beginnerThreeLevelPolicy.ts",
      "src/content/beginnerSession.ts",
      "src/pages/BeginnerSoundPlay.tsx",
      "e2e/svBeginnerActivation.spec.ts",
      ".github/workflows/sound-play-production.yml"
    ]) {
      expect(paths, "Missing production verification trigger: " + dependency).toContain(dependency);
    }
    expect(workflow).toMatch(/^  workflow_dispatch:$/m);
    expect(workflow).toMatch(/node scripts\/verify-production\.cjs "\$GITHUB_SHA"[^\n]*e2e\/svBeginnerActivation\.spec\.ts/);
  });
});

// CHANGED CONTENT, OLD NAME. Joakim decided on 27 December 2026 (18.53) that the beginner game only starts by choice, so the
// course no longer goes on to it but to mixed exercises. This now checks which languages may offer the beginner game at all.
// He approved keeping the old name (20.09), because the comparison with older versions does not accept a missing test.
describe("Bornholmslek – final guided course destination", () => {
  it("goes to Blomkampen nybörjare only when a reviewed language bank is enabled", () => {
    expect(beginnerWords.sv).toHaveLength(50);
    expect(beginnerWords.en).toHaveLength(50);
    for (const locale of ["fi","nb","da","es","fr","de","sr","zh-Hans","ja","ko"] as const) {
      expect(beginnerWords[locale]?.length === 50).toBe(false);
    }
  });
});
