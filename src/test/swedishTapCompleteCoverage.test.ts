import reviewedSentences from "../content/soundPlay/sv-sentence-reviewed.json";
import reviewedSyllables from "../content/soundPlay/sv-syllables-reviewed.json";
import { describe, expect, it } from "vitest";
import { soundTapReveal } from "../content/soundTapReveal";
import { tapSegmentsFromSource } from "../content/soundTapSegments";
import { tapRounds, swedishSentenceCounts, swedishSyllableCounts } from "../content/swedishListeningPath";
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
  it("shows the actual authored 632 sentence word boundaries, never a one-color fallback", () => {
    expect(sentences).toHaveLength(632);
    expect(new Set(sentences.map(([text]) => text)).size).toBe(632);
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

  it("shows exact authored segments for all 632 active clap words", () => {
    expect(syllables).toHaveLength(635);
    expect(new Set(syllables.map(([text]) => text)).size).toBe(635);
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

  it("uses the unambiguous two-beat glassbåt replacement without changing the existing task ID", () => {
    const rows = tapRounds("syllables");
    const round = rows.find(row => row[3]?.oralTaskId === "soundplay.sv.syllables.candidate.348");
    expect(rows.filter(row => row[3]?.oralTaskId === "soundplay.sv.syllables.candidate.348")).toHaveLength(1);
    expect(round?.[0]).toBe("glassbåt.");
    expect(round?.[1]).toBe("2");
    expect(rows.some(row => row[0] === "glasskiosk.")).toBe(false);
    const shown = soundTapReveal(makeRound("glassbåt", 2, "syllables"), "sv");
    expect(shown?.exactBreaks).toBe(true);
    expect(shown?.parts).toEqual(["glass", "båt"]);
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


describe("Swedish count runtime retains the independent reviewed manifest", () => {
  for (const [mode, manifest, expected] of [
    ["sentence", reviewedSentences, 500],
    ["syllables", reviewedSyllables, 497],
  ] as const) {
    it(`exposes every reviewed ${mode} ID exactly once with its original prompt and answer`, () => {
      const rounds = tapRounds(mode);
      expect(rounds).toHaveLength(mode === "sentence" ? 632 : 635);
      expect(manifest).toHaveLength(expected);
      const actual = rounds.flatMap(round => round[3]?.oralTaskId ? [[round[3].oralTaskId, round] as const] : []);
      expect(actual).toHaveLength(expected);
      expect(new Set(actual.map(([id]) => id)).size).toBe(expected);
      const byId = new Map(actual);
      for (const row of manifest) {
        const round = byId.get(row.id);
        expect(round?.[0], row.id).toBe(row.spokenText + ".");
        expect(round?.[1], row.id).toBe(String(row.correctCount));
        expect(round?.[3]?.taps, row.id).toBe(row.correctCount);
      }
    });
  }
});
