import { describe, expect, it } from "vitest";
import { playableSoundRounds } from "../content/playableSoundRounds";
import { swedishOddOnsetRounds, swedishRemovePartRounds } from "../content/swedishOralChallenges";
import { englishOddOnsetRounds, englishRemovePartRounds } from "../content/englishOralChallenges";

// Regression for the former TS2345 at playableSoundRounds.ts:266.
// Real speech/browser/iPad acceptance is separate; these are routing tests.
describe("Bornholmslek challenge-mode routing", () => {
  it("routes Swedish initial-sound contrast to authored rounds", () => {
    expect(playableSoundRounds("sv", "oddOnset")).toBe(swedishOddOnsetRounds);
    expect(swedishOddOnsetRounds).toHaveLength(16);
  });
  it("routes Swedish compound subtraction to authored rounds", () => {
    expect(playableSoundRounds("sv", "removePart")).toBe(swedishRemovePartRounds);
    expect(swedishRemovePartRounds).toHaveLength(18);
  });
  it("routes English initial-sound contrast to authored rounds", () => {
    expect(playableSoundRounds("en", "oddOnset")).toBe(englishOddOnsetRounds);
    expect(englishOddOnsetRounds).toHaveLength(16);
  });
  it("routes English compound subtraction to authored rounds", () => {
    expect(playableSoundRounds("en", "removePart")).toBe(englishRemovePartRounds);
    expect(englishRemovePartRounds).toHaveLength(18);
  });
  it("does not activate an unreviewed Finnish challenge bank", () => {
    const fallback = playableSoundRounds("fi", "all");
    expect(playableSoundRounds("fi", "oddOnset")).toHaveLength(fallback.length);
    expect(playableSoundRounds("fi", "removePart")).toHaveLength(fallback.length);
  });
});
