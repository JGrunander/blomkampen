import { describe, expect, it } from "vitest";
import additions from "@/content/swedishSoundPlayAdditions.json";
import { playableSoundRounds } from "@/content/playableSoundRounds";
import { addedSwedishRounds, isSwedishAddedRound } from "@/content/swedishSoundPlayAdditions";
import { soundPictureContrastKey, soundPlayPictures } from "@/content/swedishSoundPlayWords";
import { hasExactPartRemovalBoundary } from "@/content/soundPartRemoval";

const modes = ["onset", "rhyme", "ending", "oddOnset", "removePart", "compounds"] as const;
const counts = { onset: 444, rhyme: 338, ending: 289, oddOnset: 369, removePart: 238, compounds: 173 };

describe("Swedish exercises added 2026-12-26", () => {
  it.each(modes)("%s is playable, also in mixed practice", mode => {
    expect(addedSwedishRounds(mode)).toHaveLength(counts[mode]);
    expect(playableSoundRounds("sv", mode).filter(isSwedishAddedRound)).toHaveLength(counts[mode]);
    expect(playableSoundRounds("sv", "all").filter(isSwedishAddedRound)).toHaveLength(1851);
  });

  it("has three different pictures and one right answer for every choice", () => {
    for (const mode of modes) for (const [question, answer, options] of addedSwedishRounds(mode)) {
      expect(options, question).toHaveLength(3);
      expect(options.filter(option => option === answer)).toHaveLength(1);
      expect(options.every(option => soundPlayPictures[option]), options.join()).toBe(true);
      expect(new Set(options.map(soundPictureContrastKey)).size, options.join()).toBe(3);
    }
    for (const [compound, removed, answer] of additions.removePart) expect(hasExactPartRemovalBoundary(compound, removed, answer), compound).toBe(true);
    for (const [answer, parts] of additions.syllableBlends as [string, string[], string[]][]) expect(parts.join("")).toBe(answer);
  });

  it("repeats no task that was already there", () => {
    const key = ([question, answer, options, meta]: ReturnType<typeof addedSwedishRounds>[number]) => JSON.stringify(
      [question, answer, meta?.compoundWord, meta?.removedPart, meta?.stage === "oddOnset" ? [...options].sort() : 0]);
    for (const mode of modes) {
      const earlier = new Set(playableSoundRounds("sv", mode).filter(round => !isSwedishAddedRound(round)).map(key));
      const added = addedSwedishRounds(mode).map(key);
      expect(new Set(added).size, mode).toBe(added.length);
      expect(added.filter(task => earlier.has(task)), mode).toEqual([]);
    }
  });
});
