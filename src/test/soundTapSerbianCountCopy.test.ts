import { describe, expect, it } from "vitest";
import { soundTapReveal } from "../content/soundTapReveal";
import type { SoundPlayRound } from "../content/swedishSoundPlayWords";

// These are count-copy fixtures, not validated Serbian phonological exercises.
const countRound = (count: number, words = false): SoundPlayRound =>
  ["пример", String(count), [], {
    taps: count,
    stage: words ? "sentence" : "syllables",
    unit: words ? "words" : "syllables",
  }];

describe("Bornholmslek – Serbian count labels in the two oral counting exercises", () => {
  it.each([
    [1, "1 слог"],
    [2, "2 слога"],
    [3, "3 слога"],
    [4, "4 слога"],
    [5, "5 слогова"],
    [6, "6 слогова"],
    [10, "10 слогова"],
    [11, "11 слогова"],
    [12, "12 слогова"],
    [13, "13 слогова"],
    [14, "14 слогова"],
    [15, "15 слогова"],
    [20, "20 слогова"],
    [21, "21 слог"],
    [22, "22 слога"],
    [24, "24 слога"],
    [25, "25 слогова"],
    [101, "101 слог"],
    [111, "111 слогова"],
    [112, "112 слогова"],
    [114, "114 слогова"],
    [121, "121 слог"],
    [122, "122 слога"],
    [125, "125 слогова"],
  ] as const)("formats %i syllables as %s", (count, expected) => {
    expect(soundTapReveal(countRound(count), "sr")?.countLabel).toBe(expected);
  });

  it.each([
    [1, "1 реч"],
    [2, "2 речи"],
    [5, "5 речи"],
  ] as const)("does not change the existing Serbian word-count label for %i", (count, expected) => {
    expect(soundTapReveal(countRound(count, true), "sr")?.countLabel).toBe(expected);
  });

  it("does not change another language's plural labels", () => {
    expect(soundTapReveal(countRound(5), "sv")?.countLabel).toBe("5 stavelser");
    expect(soundTapReveal(countRound(5), "en")?.countLabel).toBe("5 syllables");
  });

  it("does not show a facit if a question has no valid count", () => {
    expect(soundTapReveal(countRound(0), "sr")).toBeNull();
  });
});
