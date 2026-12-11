import { describe, expect, it } from "vitest";
import { resolveObjectEffect } from "../content/swedishEffectResolver";
import type { ContentLanguage } from "../content/validation";

const originals = {"/src/assets/bornholmslek/ljud/cat.mp3": "original-cat",
  "/src/assets/bornholmslek/ljud/dog.mp3": "original-dog",
  "/src/assets/bornholmslek/ljud/piano.mp3": "original-piano",
  "/src/assets/bornholmslek/ljud/guitar.mp3": "original-guitar"};
const waves = {"/src/assets/bornholmslek/ljud/storm.wav": "original-storm"};
const approved = {cat: "integrated-cat", dog: "unused", piano: "unused", guitar: "unused"};
const others: ContentLanguage[] = ["en","fi","nb","da","de","es","fr","sr","zh-Hans","ja","ko"];

describe("Swedish-only environmental effect resolver", () => {
  it("uses an explicitly approved Swedish listen effect", () => {
    expect(resolveObjectEffect("sv", "cat", originals, waves, true, approved)).toBe("integrated-cat");
  });
  it("retains the original until an approved delivery is configured", () => {
    expect(resolveObjectEffect("sv", "cat", originals, waves)).toBe("original-cat");
  });
  it("keeps all other languages and exercise stages on the original", () => {
    for (const language of others) expect(resolveObjectEffect(language, "cat", originals, waves, true, approved)).toBe("original-cat");
    expect(resolveObjectEffect("sv", "cat", originals, waves, false, approved)).toBe("original-cat");
  });
  it("never replaces the three preserved sounds", () => {
    for (const id of ["dog","piano","guitar"]) expect(resolveObjectEffect("sv", id, originals, waves, true, approved)).toBe("original-"+id);
  });
  it("retains WAV fallback and missing-file behavior", () => {
    expect(resolveObjectEffect("sv", "storm", originals, waves)).toBe("original-storm");
    expect(resolveObjectEffect("sv", "missing", originals, waves)).toBeUndefined();
  });
});
