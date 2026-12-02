import { describe, expect, it } from "vitest";
import { hasExactPartRemovalBoundary } from "../content/soundPartRemoval";
import source from "../content/soundPlay/en-au-remove-part-454-503-20261124-draft.json";

describe("explicit en-AU open compound boundaries", () => {
  it("preserves existing closed-compound behavior", () => {
    expect(hasExactPartRemovalBoundary("snowman", "snow", "man")).toBe(true);
    expect(hasExactPartRemovalBoundary("snowman", "man", "snow", "sv")).toBe(true);
  });
  it("permits exactly one space at the complete word boundary only for en-AU", () => {
    expect(hasExactPartRemovalBoundary("music box", "music", "box", "en-AU")).toBe(true);
    expect(hasExactPartRemovalBoundary("music box", "box", "music", "en-AU")).toBe(true);
    for (const locale of [undefined, "en", "en-CA", "sv"]) expect(hasExactPartRemovalBoundary("music box", "music", "box", locale)).toBe(false);
    for (const compound of ["music  box", "music\tbox", "music-box"]) expect(hasExactPartRemovalBoundary(compound, "music", "box", "en-AU")).toBe(false);
    expect(hasExactPartRemovalBoundary("music box", "us", "mic box", "en-AU")).toBe(false);
    expect(hasExactPartRemovalBoundary("music box", "music", "cat", "en-AU")).toBe(false);
    expect(hasExactPartRemovalBoundary("music box", "music ", "box", "en-AU")).toBe(false);
    expect(hasExactPartRemovalBoundary("music box", "music", " box", "en-AU")).toBe(false);
    expect(hasExactPartRemovalBoundary("toy music box", "toy", "music box", "en-AU")).toBe(false);
    expect(hasExactPartRemovalBoundary("music box", "", "music box", "en-AU")).toBe(false);
  });
  it("checks all fifty original unactivated source rows without changing IDs or scope", () => {
    expect(new Set(source.entries.map(row => row.id)).size).toBe(50);
    for (const row of source.entries) {
      expect(hasExactPartRemovalBoundary(row.compoundWord, row.removedPart, row.remainingPart)).toBe(false);
      expect(hasExactPartRemovalBoundary(row.compoundWord, row.removedPart, row.remainingPart, "en-AU")).toBe(true);
      expect(row.answer).toBe(row.remainingPart);
      expect(row.pictureChoices[row.correctIndex].word).toBe(row.answer);
      expect(row.playable).toBe(false);
    }
  });
});
