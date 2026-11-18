import {describe, expect, it} from "vitest";
import {guidedRounds} from "../content/swedishListeningPath";
import {soundPlayPictures} from "../content/swedishSoundPlayWords";
import {shortSoundPrompt} from "../content/soundPlayAdaptive";
import {createSoundPlayDeck, soundRoundStage} from "../content/soundRoundQueue";
import {playableSoundRounds} from "../content/playableSoundRounds";

describe("Swedish Bornholmslek – 50 distinct compound words", () => {
  const authored = [
    ["Vilket ord får du av is och bit?", "isbit", "katt", "bil", "is … bit"],
    ["Vilket ord får du av juice och paket?", "juicepaket", "hund", "buss", "juice … paket"],
  ] as const;

  it("keeps 50 authored independent answers apart from 1 000 distractor variants", () => {
    const rounds = guidedRounds("compounds");
    expect(rounds).toHaveLength(1050);
    const base = rounds.slice(0, 50);
    expect(new Set(base.map((round) => round[1])).size).toBe(50);
    expect(new Set(rounds.map((round) => round[0])).size).toBe(50);
    expect(createSoundPlayDeck(rounds, "compounds", () => 0.35)).toHaveLength(50);
    expect(base.every((round) => soundRoundStage(round) === "compounds")).toBe(true);
  });

  it("the two new tasks have meaningful local segments, one answer and three different pictures", () => {
    const base = guidedRounds("compounds").slice(0, 50);
    for (const [prompt, answer, wrong1, wrong2, replay] of authored) {
      const matches = base.filter((round) => round[0] === prompt);
      expect(matches).toHaveLength(1);
      const round = matches[0];
      expect(round[1]).toBe(answer);
      expect(round[2]).toHaveLength(3);
      expect(new Set(round[2]).size).toBe(3);
      expect(round[2]).toContain(answer);
      expect(round[2]).toContain(wrong1);
      expect(round[2]).toContain(wrong2);
      expect(new Set(round[2].map((word) => soundPlayPictures[word])).size).toBe(3);
      expect(shortSoundPrompt(round, "sv")).toBe(replay);
    }
  });

  it("makes the first 50 source identities available in mixed and staged practice", () => {
    for (const mode of ["all", "course"] as const) {
      const deck = createSoundPlayDeck(playableSoundRounds("sv", mode), mode, () => 0.35);
      const compounds = deck.filter((round) => round[0].startsWith("Vilket ord får du av "));
      expect(new Set(compounds.map((round) => round[1])).size).toBe(50);
      for (const [prompt] of authored) expect(compounds.some((round) => round[0] === prompt)).toBe(true);
    }
  });
});
