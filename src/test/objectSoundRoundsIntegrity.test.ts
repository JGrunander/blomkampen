import { describe, expect, it } from "vitest";
import { objectSound, objectSoundCopy, objectSoundRounds } from "../content/objectSoundPlay";

// Runtime-source integrity only: these assertions do not audition audio clips
// or confirm that a child recognizes their sound in a real device session.
const languages = Object.keys(objectSoundCopy) as (keyof typeof objectSoundCopy)[];
const excluded = new Set(["knock", "ticking", "rain", "snowstorm"]);

describe("Bornholmslek object-sound activity source integrity", () => {
  it("enumerates all 12 authored languages, independently of word-game banks", () => {
    expect(languages).toHaveLength(12);
    expect(new Set(languages).size).toBe(languages.length);
  });

  it.each(languages)("%s has twenty-nine independent questions with resolved distractor clips", language => {
    const rounds = objectSoundRounds(language);
    expect(rounds).toHaveLength(29);
    expect(new Set(rounds.map(round => round[3]?.clip)).size).toBe(rounds.length);
    for (const round of rounds) {
      const clip = round[3]?.clip;
      expect(round[0]).toBe(objectSoundCopy[language].question);
      expect(round[3]?.stage).toBe("listen");
      expect(clip).toBeTruthy();
      expect(excluded.has(clip ?? "")).toBe(false);
      expect(round[2]).toHaveLength(3);
      expect(new Set(round[2]).size).toBe(3);
      expect(round[2].filter(choice => choice === round[1])).toHaveLength(1);
      expect(objectSound(language, round[1])?.clip).toBe(clip);
      for (const choice of round[2]) {
        const resolved = objectSound(language, choice);
        expect(resolved?.clip).toBeTruthy();
        expect(resolved?.picture).toBeTruthy();
        expect(excluded.has(resolved?.clip ?? "")).toBe(false);
      }
    }
  });
});
