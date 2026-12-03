import { describe, expect, it } from "vitest";
import { soundTapReveal } from "../content/soundTapReveal";
import { tapSegmentsFromSource } from "../content/soundTapSegments";
import { swedishSentenceCounts, swedishSyllableCounts } from "../content/swedishListeningPath";
import { additionalSwedishSentences, additionalSwedishSyllables } from "../content/swedishListeningExpansion20261112";
import type { SoundPlayRound } from "../content/swedishSoundPlayWords";

// Source-integrity regression for the two children's counting games.
// It does not claim independent Swedish phonology, real sv-SE voice playback,
// browser layout, accessibility or physical device acceptance.
const sentences = [...swedishSentenceCounts, ...additionalSwedishSentences];
const syllables = [...swedishSyllableCounts, ...additionalSwedishSyllables];

function makeRound(text: string, taps: number, mode: "sentence" | "syllables"): SoundPlayRound {
  return [text, String(taps), [], {
    taps, stage: mode, unit: mode === "sentence" ? "words" : "syllables",
  }];
}

describe("Swedish Bornholmslek: exact source segmentation across the entire active bank", () => {
  it("shows the actual authored 231 sentence word boundaries, never a one-color fallback", () => {
    expect(sentences).toHaveLength(231);
    expect(new Set(sentences.map(([text]) => text)).size).toBe(231);
    for (const [text, count] of sentences) {
      const shown = soundTapReveal(makeRound(text, count, "sentence"), "sv");
      expect(shown?.exactBreaks, text).toBe(true);
      expect(tapSegmentsFromSource("sv", makeRound(text, count, "sentence")), text)
        .toEqual(text.split(" "));
      expect(shown?.parts, text).toHaveLength(count);
      expect(shown?.parts.join(" "), text).toBe(text);
      expect(shown?.countLabel, text).toBe(`${count} ord`);
    }
  });

  it("shows exact authored segments for all 238 active clap words", () => {
    expect(syllables).toHaveLength(238);
    expect(new Set(syllables.map(([text]) => text)).size).toBe(238);
    for (const [text, count] of syllables) {
      const shown = soundTapReveal(makeRound(text, count, "syllables"), "sv");
      expect(shown?.exactBreaks, text).toBe(true);
      expect(shown?.parts, text).toHaveLength(count);
      expect(shown?.parts.join(""), text).toBe(text);
      expect(shown?.countLabel, text).toBe(`${count} ${count === 1 ? "stavelse" : "stavelser"}`);
    }
  });

  it("colors the two familiar beats of mössa rather than splitting off a lone a", () => {
    const shown = soundTapReveal(makeRound("mössa", 2, "syllables"), "sv");
    expect(shown?.parts).toEqual(["mös", "sa"]);
    expect(shown?.exactBreaks).toBe(true);
  });

  it("keeps the ck together across the four visible parts of nyckelpiga", () => {
    const shown = soundTapReveal(makeRound("nyckelpiga", 4, "syllables"), "sv");
    expect(shown?.parts).toEqual(["nyck", "el", "pi", "ga"]);
    expect(shown?.exactBreaks).toBe(true);
  });

  it("does not invent visually misleading clap boundaries for an unknown source", () => {
    const shown = soundTapReveal(makeRound("främmandestavelseord", 4, "syllables"), "sv");
    expect(shown?.parts).toEqual(["främmandestavelseord"]);
    expect(shown?.exactBreaks).toBe(false);
    expect(shown?.countLabel).toBe("4 stavelser");
  });
  it("does not guess word boundaries for an unsourced Swedish sentence", () => {
    const shown=soundTapReveal(makeRound("Främmande ordpar", 2, "sentence"), "sv");
    expect(shown?.countLabel).toBe("2 ord");
    expect(shown?.exactBreaks).toBe(false);
    expect(shown?.parts).toEqual(["Främmande ordpar"]);
  });

  it("uses explicitly authored spoken units in new counting rounds", () => {
    const round:SoundPlayRound=["Främmande ordpar","2",[],{
      taps:2,unit:"words",stage:"sentence",spokenSegments:["Främmande","ordpar"],
    }];
    const shown=soundTapReveal(round,"sv");
    expect(shown?.parts).toEqual(["Främmande","ordpar"]);
    expect(shown?.exactBreaks).toBe(true);
  });

  it("does not accept inaccurate authored units with a superficially correct count", () => {
    const round:SoundPlayRound=["Främmande ordpar","2",[],{
      taps:2,unit:"words",stage:"sentence",spokenSegments:["Främmande","ord"],
    }];
    const shown=soundTapReveal(round,"sv");
    expect(shown?.exactBreaks).toBe(false);
    expect(shown?.parts).toEqual(["Främmande ordpar"]);
  });

});
