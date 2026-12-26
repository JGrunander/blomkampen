import { describe, expect, it } from "vitest";
import { readSharedSound, soundShareUrl } from "../utils/soundSharing";
import { soundCategoryOptions } from "../components/SoundPlayModePicker";

const options = [...soundCategoryOptions("sv"), { mode: "beginner" as const }];
const roundTrip = (shared: Parameters<typeof soundShareUrl>[2]) =>
  readSharedSound(new URL(soundShareUrl("https://spel.test", "sv", shared)).search, options);

describe("sharing Språklekar", () => {
  it("opens every single exercise again, with and without the lock", () => {
    for (const { mode, categoryId } of options as { mode: never; categoryId?: string }[]) for (const locked of [true, false]) {
      const selections = [{ mode, ...(categoryId ? { categoryId } : {}) }];
      expect(roundTrip({ selections, locked })).toEqual({ selections, locked });
    }
  });
  it("keeps several exercises and the whole mode apart", () => {
    expect(roundTrip({ selections: [{ mode: "rhyme" }, { mode: "syllables" }], locked: true })?.selections).toHaveLength(2);
    expect(roundTrip({ selections: [], locked: true })).toEqual({ selections: [], locked: true });
  });
  it("opens the whole mode when an exercise is unknown, and ignores ordinary links", () => {
    expect(readSharedSound("?lang=sv&sound=finnsinte", options)).toEqual({ selections: [], locked: false });
    expect(readSharedSound("?lang=sv&category=djur", options)).toBeNull();
  });
  it("keeps the Swedish and English part's own address", () => {
    expect(new URL(soundShareUrl("https://spel.test", "en", { selections: [], locked: false }, "/dela/svenska/engelska")).pathname).toBe("/dela/svenska/engelska");
  });
});
