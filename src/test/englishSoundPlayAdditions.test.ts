import { describe, expect, it } from "vitest";
import additions from "@/content/englishSoundPlayAdditions.json";
import { englishPictureContrastKey } from "@/content/englishPictureContrast";
import { englishPictures } from "@/content/englishSoundPlay";
import { playableSoundRounds } from "@/content/playableSoundRounds";
import { hasExactPartRemovalBoundary } from "@/content/soundPartRemoval";

const key = (round: readonly unknown[]) => JSON.stringify(round.slice(0, 2)).toLowerCase();

describe("English exercises added 2026-12-26", () => {
  it.each([["removePart", 181], ["oddOnset", 113], ["sentence", 632], ["syllables", 635], ["rhyme", 1089], ["ending", 1146]] as const)(
    "%s is playable", (mode, count) => expect(playableSoundRounds("en", mode)).toHaveLength(count));

  it("counts exactly the parts that are listed", () => {
    for (const [text, parts] of additions.sentences as [string, string[]][]) expect(parts, text).toEqual(text.split(" "));
    for (const [text, parts] of additions.syllables as [string, string[]][]) expect(parts.join(""), text).toBe(text.replace(/\s/g, ""));
  });

  it("has three different pictures and one right answer for every choice", () => {
    const choices = [...additions.rhyme, ...additions.ending].map(row => [row[1] as string, row[2] as string[]] as const)
      .concat(additions.oddOnset.map(row => [row[2], row.slice(0, 3)] as const), additions.removePart.map(row => [row[2], row.slice(2)] as const));
    for (const [answer, options] of choices) {
      expect(options).toHaveLength(3);
      expect(options.filter(option => option === answer)).toHaveLength(1);
      expect(options.every(option => englishPictures[option]), options.join()).toBe(true);
      expect(new Set(options.map(englishPictureContrastKey)).size, options.join()).toBe(3);
    }
    for (const [compound, removed, answer] of additions.removePart) expect(hasExactPartRemovalBoundary(compound, removed, answer), compound).toBe(true);
  });

  it("repeats no sentence or word that was already there", () => {
    for (const mode of ["sentence", "syllables"] as const) {
      const all = playableSoundRounds("en", mode).map(key);
      expect(new Set(all).size).toBe(all.length);
    }
  });

  it("teaches that wash ends like fish, and shell like bell", () => {
    const rounds = playableSoundRounds("en", "ending");
    const wash = rounds.filter(round => round[0].includes(" as wash?"));
    expect(wash.length).toBeGreaterThan(0);
    expect(new Set(wash.map(round => round[1]))).toEqual(new Set(["fish"]));
    for (const [, answer, options] of rounds) if (answer === "bell") expect(options).not.toContain("shell");
  });
});
