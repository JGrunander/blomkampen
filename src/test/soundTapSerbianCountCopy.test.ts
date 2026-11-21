import { describe, expect, it } from "vitest";
import { soundTapReveal } from "../content/soundTapReveal";
import type { SoundPlayRound } from "../content/swedishSoundPlayWords";

// Copy-only test fixtures. Their counts are deliberately NOT claims about
// real spoken syllables, and no device voice or Serbian phonology is approved.
const makeCountRound = (count: number, words = false): SoundPlayRound =>
  ["пример", String(count), [], {
    taps: count, stage: words ? "sentence" : "syllables",
    unit: words ? "words" : "syllables",
  }];

describe("Bornholmslek Serbian count copy", () => {
  it.each([
    [1, "1 слог"], [2, "2 слога"], [3, "3 слога"], [4, "4 слога"],
    [5, "5 слогова"], [6, "6 слогова"], [11, "11 слогова"],
    [12, "12 слогова"], [14, "14 слогова"], [21, "21 слог"],
    [22, "22 слога"], [25, "25 слогова"],
  ])("formats %i syllables as %s", (count, expected) => {
    expect(soundTapReveal(makeCountRound(count), "sr")?.countLabel).toBe(expected);
  });

  it.each([[1, "1 реч"], [2, "2 речи"], [5, "5 речи"]])(
    "preserves existing word-count copy for %i words", (count, expected) => {
      expect(soundTapReveal(makeCountRound(count, true), "sr")?.countLabel).toBe(expected);
    },
  );
});
