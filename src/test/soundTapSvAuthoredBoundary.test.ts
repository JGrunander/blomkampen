import { expect, it } from "vitest";
import { soundTapReveal } from "../content/soundTapReveal";
import type { SoundPlayRound } from "../content/swedishSoundPlayWords";

it("keeps ck intact in the source-authored Swedish nyckelpiga clap answer", () => {
  const round: SoundPlayRound = [
    "nyckelpiga", "4", [],
    { taps: 4, unit: "syllables", stage: "syllables" },
  ];
  const revealed = soundTapReveal(round, "sv");
  expect(revealed?.exactBreaks).toBe(true);
  expect(revealed?.parts).toEqual(["nyck", "el", "pi", "ga"]);
  expect(revealed?.parts.join("")).toBe("nyckelpiga");
  expect(revealed?.countLabel).toBe("4 stavelser");
});
