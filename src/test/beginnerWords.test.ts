import { describe, expect, it } from "vitest";
import { beginnerChoices, beginnerSwedishWords, beginnerCourseDestination } from "@/content/beginnerWords";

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


describe("Bornholmslek – final guided course destination", () => {
  it("goes to Blomkampen nybörjare only when a reviewed language bank is enabled", () => {
    expect(beginnerCourseDestination("sv")).toBe("beginner");
    for (const locale of ["en","fi","nb","da","es","fr","de","sr","zh-Hans","ja","ko"] as const) {
      expect(beginnerCourseDestination(locale)).toBe("all");
    }
  });
});

