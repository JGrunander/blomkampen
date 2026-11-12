import {describe, expect, it} from "vitest";
import {objectSound, objectSoundCopy, objectSoundRounds} from "../content/objectSoundPlay";
import type {ContentLanguage} from "../content/validation";

describe("environmental sound tasks", () => {
  for (const language of Object.keys(objectSoundCopy) as ContentLanguage[]) {
    it(language + ": every selectable picture can play its own sound", () => {
      const rounds = objectSoundRounds(language);
      expect(rounds).toHaveLength(13);
      expect(new Set(rounds.map(round => round[1])).size).toBe(13);
      for (const [, answer, choices, activity] of rounds) {
        expect(choices.filter(choice => choice === answer)).toHaveLength(1);
        expect(new Set(choices).size).toBe(3);
        expect(activity?.stage).toBe("listen");
        expect(objectSound(language, answer)?.clip).toBe(activity?.clip);
        for (const choice of choices) expect(objectSound(language, choice)?.clip).toBeTruthy();
      }
      const storm = rounds.filter(round => round[3]?.clip === "snowstorm");
      expect(storm).toHaveLength(1);
      expect(storm[0][1]).not.toBe("Snö");
    });
  }
  it("keeps ordinary snow and unrelated vocabulary outside the environmental bank", () => {
    expect(objectSound("sv", "Snö")).toBeUndefined();
    expect(objectSound("sv", "Banan")).toBeUndefined();
  });
});
