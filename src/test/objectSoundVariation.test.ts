import { describe, it, expect } from "vitest";
import { objectSoundRounds, objectSoundCopy } from "../content/objectSoundPlay";
import type { ContentLanguage } from "../content/validation";

describe("object sound option variation", () => {
  for (const language of Object.keys(objectSoundCopy) as ContentLanguage[]) {
    it(`keeps unique valid choices and varies options in ${language}`, () => {
      const first = objectSoundRounds(language, () => 0);
      const second = objectSoundRounds(language, () => 0.99);
      expect(first).toHaveLength(9);
      expect(second.map(row => row[1])).toEqual(first.map(row => row[1]));
      for (const row of [...first, ...second]) {
        expect(new Set(row[2]).size).toBe(3);
        expect(row[2].filter(choice => choice === row[1])).toHaveLength(1);
      }
      expect(first.map(row => row[2])).not.toEqual(second.map(row => row[2]));
    });
  }
});
