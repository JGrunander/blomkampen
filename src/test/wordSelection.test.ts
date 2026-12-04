import { describe, expect, it } from "vitest";
import { swedishWords } from "@/data/swedishWords";
import { englishWords } from "@/data/englishWords";
import { serbianWords } from "@/data/serbianWords";
import { matchesFilter } from "@/utils/wordClassHelper";
import { eligibleWords } from "@/utils/wordSelection";

describe("special categories require explicit selection", () => {
  for (const category of ["🟡 Babblarna", "🟡 Бабларна", "🤟 Teckenspråk Vanliga", "🔤 Teckenspråk Alfabet"]) {
    it(`excludes ${category} from all and nouns`, () => {
      expect(matchesFilter(category, { type: "all" })).toBe(false);
      expect(matchesFilter(category, { type: "wordclass", wordClass: "substantiv" })).toBe(false);
    });
  }
  it("allows Serbian Babblarna only when explicitly selected", () => {
    expect(matchesFilter("🟡 Бабларна", { type: "category", categoryKey: "Babblarna" })).toBe(true);
    expect(matchesFilter("🟡 Бабларна", { type: "category", categoryKey: "PassarAlder1-3" })).toBe(true);
  });
  for (const [language, words] of Object.entries({ sv: swedishWords, en: englishWords, sr: serbianWords })) {
    it(`never includes special words in the default pool for ${language}`, () => {
      for (const difficulty of ["easy", "hard"] as const) {
        const pool = eligibleWords(words, difficulty);
        expect(pool.length).toBeGreaterThan(0);
        expect(pool.some(w => /Babblarna|Бабларна|Teckenspråk/.test(w.category))).toBe(false);
      }
    });
  }
  it("never falls back to excluded words when no eligible words exist", () => {
    const word = { word: "BIBBI", hint: "", category: "🟡 Babblarna", difficulty: "easy" as const };
    expect(eligibleWords([word], "easy")).toEqual([]);
    expect(eligibleWords([word], "easy", { type: "category", categoryKey: "Djur" })).toEqual([]);
    expect(eligibleWords([word], "easy", { type: "category", categoryKey: "Babblarna" })).toEqual([word]);
  });
});