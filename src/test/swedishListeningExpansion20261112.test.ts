import {describe, expect, it} from "vitest";
import {additionalSwedishSentences, additionalSwedishSyllables} from "../content/swedishListeningExpansion20261112";
import {swedishSentenceCounts, swedishSyllableCounts, tapRounds} from "../content/swedishListeningPath";
import {playableSoundRounds} from "../content/playableSoundRounds";

describe("Swedish Bornholmslek oral expansion", () => {
  it("has 60 new sentence tasks with individually correct spoken word counts", () => {
    expect(additionalSwedishSentences).toHaveLength(60);
    const old = new Set(swedishSentenceCounts.map(([word]) => word.toLocaleLowerCase("sv")));
    for (const [sentence, count] of additionalSwedishSentences) {
      expect(sentence.trim().split(/\\s+/u)).toHaveLength(count);
      expect(old.has(sentence.toLocaleLowerCase("sv"))).toBe(false);
      old.add(sentence.toLocaleLowerCase("sv"));
    }
  });
  it("has 58 new explicitly segmented syllable tasks, without repeats", () => {
    expect(additionalSwedishSyllables).toHaveLength(58);
    const old = new Set(swedishSyllableCounts.map(([word]) => word.toLocaleLowerCase("sv")));
    for (const [word, count, parts] of additionalSwedishSyllables) {
      expect(parts.split("|")).toHaveLength(count);
      expect(parts.replaceAll("|", "")).toBe(word);
      expect(old.has(word.toLocaleLowerCase("sv"))).toBe(false);
      old.add(word.toLocaleLowerCase("sv"));
    }
  });
  it("makes all 118 new tasks playable in the modes with tap answer metadata", () => {
    for (const [mode, added] of [["sentence", additionalSwedishSentences], ["syllables", additionalSwedishSyllables]] as const) {
      const rounds = tapRounds(mode);
      const direct = playableSoundRounds("sv", mode);
      expect(rounds).toHaveLength((mode === "sentence" ? swedishSentenceCounts : swedishSyllableCounts).length + added.length);
      expect(direct).toHaveLength(rounds.length);
      for (const [word, answer] of added) {
        const round = direct.find(([prompt]) => prompt === word + ".");
        expect(round).toBeDefined();
        expect(round?.[1]).toBe(String(answer));
        expect(round?.[3]?.taps).toBe(answer);
      }
    }
  });
});
