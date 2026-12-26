import { describe, expect, it } from "vitest";
import { playableSoundRounds } from "../content/playableSoundRounds";
import { createSoundPlayDeck, soundRoundIdentity, soundRoundStage } from "../content/soundRoundQueue";

let seed = 20261226;
const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;

describe("order of the questions in Språklekar", () => {
  for (const language of ["sv", "en"] as const) {
    it(`${language}: mixed practice gives every exercise the same share and never two of a kind in a row`, () => {
      const bank = playableSoundRounds(language, "all");
      const kinds = new Set(bank.map(soundRoundStage));
      for (let i = 0; i < 5; i++) {
        const deck = createSoundPlayDeck(bank, "all", random);
        expect(new Set(deck.map(soundRoundIdentity)).size).toBe(new Set(bank.map(soundRoundIdentity)).size);
        const opening = deck.slice(0, kinds.size * 3).map(soundRoundStage);
        for (const kind of kinds) expect(opening.filter(stage => stage === kind), kind).toHaveLength(3);
        expect(opening.some((stage, index) => stage === opening[index - 1])).toBe(false);
      }
    });
    it(`${language}: no exercise asks for the same picture twice in a row`, () => {
      for (const mode of ["listen", "rhyme", "compounds", "removePart", "onset", "oddOnset", "ending"] as const) {
        const deck = createSoundPlayDeck(playableSoundRounds(language, mode), mode, random);
        expect(deck.filter((round, index) => index > 0 && !round[3]?.taps && round[1] === deck[index - 1][1]), mode).toHaveLength(0);
      }
    });
  }
});
