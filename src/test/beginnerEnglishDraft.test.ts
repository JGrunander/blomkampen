import { describe, expect, it } from "vitest";
import { beginnerEnglishDraft } from "@/content/beginnerEnglishDraft";
import { reviewedEnglishBeginnerWords } from "@/content/beginnerEnglishReviewed";
import { beginnerChoices, beginnerWords } from "@/content/beginnerWords";

const alphabet = Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ");

describe("Blomkampen nybörjare – independent English draft, NOT playable", () => {
  it("contains 50 unique three-letter words with unique locally written hints", () => {
    expect(beginnerEnglishDraft).toHaveLength(50);
    expect(new Set(beginnerEnglishDraft.map(({word}) => word)).size).toBe(50);
    expect(new Set(beginnerEnglishDraft.map(({clue}) => clue)).size).toBe(50);
    for (const {word, clue} of beginnerEnglishDraft) {
      expect(word).toMatch(/^[A-Z]{3}$/);
      expect(new Set(Array.from(word)).size).toBe(3);
      expect(clue.trim().length).toBeGreaterThan(12);
      expect(clue.toUpperCase()).not.toContain(word);
    }
  });

  it("exposes only the 3 answer letters and 2 distractors in original ABC slots", () => {
    for (const {word} of beginnerEnglishDraft) {
      for (const index of [0, 1, 7, 49]) {
        const choices = beginnerChoices(word, alphabet, index);
        expect(choices.size).toBe(5);
        for (const letter of word) expect(choices.has(letter)).toBe(true);
        expect([...choices].filter(letter => !word.includes(letter))).toHaveLength(2);
        expect(alphabet.filter(letter => choices.has(letter))).toHaveLength(5);
      }
    }
  });

  it("keeps this bank unpublished until native voice and language acceptance", () => {
    // Historical draft stays separate from the independently AI-reviewed runtime bank.
    // Actual TTS/physical iPad acceptance is still separate from language acceptance.
    expect(beginnerEnglishDraft).toHaveLength(50);
    expect(beginnerWords.en).not.toBe(beginnerEnglishDraft);
    expect(beginnerWords.en).toBe(reviewedEnglishBeginnerWords);
  });
});

