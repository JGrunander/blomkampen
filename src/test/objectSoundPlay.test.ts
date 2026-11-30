import {describe, expect, it} from "vitest";
import {objectSound, objectSoundCopy, objectSoundRounds} from "../content/objectSoundPlay";
import type {ContentLanguage} from "../content/validation";

// The user removed door knocks as well as natural/ticking sounds. A fixed
// list guards against both accidental restoration and silent loss of a source.
const expectedClips = ["phone", "piano", "drum", "clock", "flute", "siren", "engine", "guitar", "dog"].sort();
const excludedClips = ["rain", "snowstorm", "ticking", "knock"];

describe("environmental sound tasks", () => {
  for (const language of Object.keys(objectSoundCopy) as ContentLanguage[]) {
    it(language + ": every selectable picture can play its own sound", () => {
      const rounds = objectSoundRounds(language);
      expect(rounds).toHaveLength(expectedClips.length);
      expect(new Set(rounds.map(round => round[1])).size).toBe(expectedClips.length);
      expect(rounds.map(round => round[3]?.clip).sort()).toEqual(expectedClips);
      for (const [, answer, choices, activity] of rounds) {
        expect(choices.filter(choice => choice === answer)).toHaveLength(1);
        expect(new Set(choices).size).toBe(3);
        expect(activity?.stage).toBe("listen");
        expect(objectSound(language, answer)?.clip).toBe(activity?.clip);
        for (const choice of choices) {
          const clip = objectSound(language, choice)?.clip;
          expect(clip).toBeTruthy();
          expect(expectedClips).toContain(clip);
          expect(excludedClips).not.toContain(clip);
        }
      }
      expect(rounds.some(round => excludedClips.includes(round[3]?.clip ?? ""))).toBe(false);
      expect(rounds.every(round => round[2].every(choice => objectSound(language, choice) !== undefined))).toBe(true);
      const similar = new Set(["phone", "clock", "siren"]);
      for (const round of rounds) expect(round[2].filter(choice => similar.has(objectSound(language, choice)?.clip ?? "")).length).toBeLessThanOrEqual(1);
    });
  }

  it("provides a distinct localized mute instruction for every active language", () => {
    for (const language of Object.keys(objectSoundCopy) as ContentLanguage[]) {
      expect(objectSoundCopy[language].muted).toBeTruthy();
      expect(objectSoundCopy[language].muted).not.toBe(objectSoundCopy[language].error);
      if (language !== "sv") expect(objectSoundCopy[language].muted).not.toMatch(/^Ljudet är avstängt/);
    }
  });
  it("keeps ordinary snow and unrelated vocabulary outside the environmental bank", () => {
    expect(objectSound("sv", "Dörr")).toBeUndefined();
    expect(objectSound("sv", "Hund")?.clip).toBe("dog");
    expect(objectSound("sv", "Snö")).toBeUndefined();
    expect(objectSound("sv", "Regn")).toBeUndefined();
    expect(objectSound("sv", "Snöstorm")).toBeUndefined();
    expect(objectSound("sv", "Klocka")).toBeUndefined();
    expect(objectSound("sv", "Väckarklocka")?.clip).toBe("clock");
    expect(objectSound("sv", "Banan")).toBeUndefined();
  });
});
