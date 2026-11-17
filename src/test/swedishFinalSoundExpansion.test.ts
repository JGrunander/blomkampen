import {describe, expect, it} from "vitest";
import {swedishFinalSoundExpansion} from "../content/swedishFinalSoundExpansion20261117";
import {swedishFinalSound} from "../content/swedishFinalSounds";
import {soundPlayPictures} from "../content/swedishSoundPlayWords";
import {guidedRounds} from "../content/swedishListeningPath";
import {playableSoundRounds} from "../content/playableSoundRounds";
import {createSoundPlayDeck, soundRoundStage} from "../content/soundRoundQueue";

describe("Swedish Bornholmslek final-sound 50 milestone", () => {
  it("keeps kiwi short /ɪ/ distinct from the long final /iː/ of bi", () => {
    expect(swedishFinalSound("kiwi")).not.toBe(swedishFinalSound("bi"));
    expect(swedishFinalSoundExpansion.some(([question, answer]) =>
      (question.endsWith("bi?") && answer === "kiwi") ||
      (question.endsWith("kiwi?") && answer === "bi"))).toBe(false);
  });
  it("includes 26 independent new spoken cue words rather than permutations", () => {
    expect(swedishFinalSoundExpansion).toHaveLength(26);
    expect(new Set(swedishFinalSoundExpansion.map(([question]) => question)).size).toBe(26);
    for (const [question, answer, wrong1, wrong2] of swedishFinalSoundExpansion) {
      const cue = question.match(/som (.+)\?$/u)?.[1];
      expect(cue).toBeTruthy();
      expect(swedishFinalSound(cue!)).toBe(swedishFinalSound(answer));
      expect(swedishFinalSound(wrong1)).not.toBe(swedishFinalSound(answer));
      expect(swedishFinalSound(wrong2)).not.toBe(swedishFinalSound(answer));
      expect(new Set([answer, wrong1, wrong2].map(word => soundPlayPictures[word])).size).toBe(3);
    }
  });
  it("checks phoneme and picture uniqueness across all 1050 authored and variant rounds", () => {
    const rounds = guidedRounds("ending");
    expect(rounds).toHaveLength(1050);
    const spokenCues = new Set<string>();
    for (const [question, answer, choices] of rounds) {
      const cue = question.match(/som (.+)\\?$/u)?.[1];
      expect(cue, question).toBeTruthy();
      spokenCues.add(cue!);
      expect(choices).toHaveLength(3);
      expect(new Set(choices).size, question).toBe(3);
      expect(choices.filter(word => word === answer), question).toEqual([answer]);
      expect(swedishFinalSound(answer), question).toBe(swedishFinalSound(cue!));
      expect(choices.filter(word => swedishFinalSound(word) === swedishFinalSound(cue!)), question).toEqual([answer]);
      expect(new Set(choices.map(word => soundPlayPictures[word])).size, question).toBe(3);
      expect(choices.every(word => Boolean(soundPlayPictures[word])), question).toBe(true);
    }
    expect(spokenCues.size).toBe(50);
  });
  it("integrates 50 distinct base cues, separately from 1000 distractor combinations", () => {
    const rounds = guidedRounds("ending");
    expect(rounds).toHaveLength(1050);
    expect(new Set(rounds.map(([question]) => question)).size).toBe(50);
  });
  it("is available as 50 distinct tasks in mixed and staged training", () => {
    for (const mode of ["all", "course"] as const) {
      const rounds = playableSoundRounds("sv", mode);
      const deck = createSoundPlayDeck(rounds, mode, () => 0.4);
      expect(deck.filter(round => soundRoundStage(round) === "ending")).toHaveLength(50);
    }
  });
});
