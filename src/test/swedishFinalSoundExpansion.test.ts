import {describe, expect, it} from "vitest";
import {swedishFinalSoundExpansion} from "../content/swedishFinalSoundExpansion20261117";
import {swedishFinalSound} from "../content/swedishFinalSounds";
import {soundPlayPictures} from "../content/swedishSoundPlayWords";
import {guidedRounds} from "../content/swedishListeningPath";

describe("Swedish Bornholmslek final-sound 50 milestone", () => {
  it("includes 26 independent new spoken cue words rather than permutations", () => {
    expect(swedishFinalSoundExpansion).toHaveLength(26);
    expect(new Set(swedishFinalSoundExpansion.map(([question]) => question)).size).toBe(26);
    for (const [question, answer, wrong1, wrong2] of swedishFinalSoundExpansion) {
      const cue = question.match(/som (.+)\\?$/u)?.[1];
      expect(cue).toBeTruthy();
      expect(swedishFinalSound(cue!)).toBe(swedishFinalSound(answer));
      expect(swedishFinalSound(wrong1)).not.toBe(swedishFinalSound(answer));
      expect(swedishFinalSound(wrong2)).not.toBe(swedishFinalSound(answer));
      expect(new Set([answer, wrong1, wrong2].map(word => soundPlayPictures[word])).size).toBe(3);
    }
  });
  it("integrates 50 distinct base cues, separately from 1000 distractor combinations", () => {
    const rounds = guidedRounds("ending");
    expect(rounds).toHaveLength(1050);
    expect(new Set(rounds.map(([question]) => question)).size).toBe(50);
  });
});
