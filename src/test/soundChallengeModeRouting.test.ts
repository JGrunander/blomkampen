import { describe, expect, it } from "vitest";
import { playableSoundRounds } from "../content/playableSoundRounds";
import { objectSound, objectSoundRounds } from "../content/objectSoundPlay";
import { createSoundPlayDeck, soundRoundStage } from "../content/soundRoundQueue";
import type { ContentLanguage } from "../content/validation";
import type { SoundPlayRound } from "../content/swedishSoundPlayWords";
import { swedishOddOnsetRounds, swedishRemovePartRounds } from "../content/swedishOralChallenges";
import { englishOddOnsetRounds, englishRemovePartRounds } from "../content/englishOralChallenges";
import { finnishOddOnsetRounds, finnishRemovePartRounds } from "../content/finnishOralChallenges";
import { norwegianOddOnsetRounds, norwegianRemovePartRounds } from "../content/norwegianOralChallenges";
import { danishOddOnsetRounds, danishRemovePartRounds } from "../content/danishOralChallenges";
import { spanishOddOnsetRounds, spanishRemovePartRounds } from "../content/spanishOralChallenges";
import { frenchOddOnsetRounds, frenchRemovePartRounds } from "../content/frenchOralChallenges";
import { germanOddOnsetRounds, germanRemovePartRounds } from "../content/germanOralChallenges";
import { serbianOddOnsetRounds, serbianRemovePartRounds } from "../content/serbianOralChallenges";
import { chineseOddOnsetRounds, chineseRemovePartRounds } from "../content/chineseOralChallenges";
import { japaneseOddOnsetRounds, japaneseRemovePartRounds } from "../content/japaneseOralChallenges";
import { koreanOddOnsetRounds, koreanRemovePartRounds } from "../content/koreanOralChallenges";

// The former Finnish fallback assertion predates FiChallenge01 and was false.
// All twelve supported locales now have authored, active challenge routes.
const integrated: ReadonlyArray<{ language: ContentLanguage; odd: SoundPlayRound[]; removal: SoundPlayRound[] }> = [
  { language: "sv", odd: swedishOddOnsetRounds, removal: swedishRemovePartRounds },
  { language: "en", odd: englishOddOnsetRounds, removal: englishRemovePartRounds },
  { language: "fi", odd: finnishOddOnsetRounds, removal: finnishRemovePartRounds },
  { language: "nb", odd: norwegianOddOnsetRounds, removal: norwegianRemovePartRounds },
  { language: "da", odd: danishOddOnsetRounds, removal: danishRemovePartRounds },
  { language: "es", odd: spanishOddOnsetRounds, removal: spanishRemovePartRounds },
  { language: "fr", odd: frenchOddOnsetRounds, removal: frenchRemovePartRounds },
  { language: "de", odd: germanOddOnsetRounds, removal: germanRemovePartRounds },
  { language: "sr", odd: serbianOddOnsetRounds, removal: serbianRemovePartRounds },
  { language: "zh-Hans", odd: chineseOddOnsetRounds, removal: chineseRemovePartRounds },
  { language: "ja", odd: japaneseOddOnsetRounds, removal: japaneseRemovePartRounds },
  { language: "ko", odd: koreanOddOnsetRounds, removal: koreanRemovePartRounds },
];

const expectedListeningClips = ["clock", "dog", "drum", "engine", "flute", "guitar", "phone", "piano", "siren"];
const excludedListeningClips = ["knock", "rain", "snowstorm", "ticking", "shutter"];

describe("Bornholmslek challenge-mode routing and listening safety", () => {
  for (const { language, odd, removal } of integrated) {
    it(`${language} routes two distinct oral exercises without a fallback`, () => {
      expect(playableSoundRounds(language, "oddOnset")).toBe(odd);
      expect(playableSoundRounds(language, "removePart")).toBe(removal);
      expect(odd.length).toBeGreaterThan(0);
      expect(removal.length).toBeGreaterThan(0);
      const tasks = [...odd, ...removal];
      expect(new Set(tasks.map(row => row[3]?.oralTaskId)).size).toBe(tasks.length);
      for (const [question, answer, choices, meta] of tasks) {
        expect(question).not.toBe("");
        expect(choices).toHaveLength(3);
        expect(new Set(choices).size).toBe(3);
        expect(choices).toContain(answer);
        expect(meta?.answerExplanation).toBeTruthy();
        expect(meta?.oralTaskId).toBeTruthy();
      }
      expect(odd.every(row => row[3]?.stage === "oddOnset")).toBe(true);
      expect(removal.every(row => row[3]?.stage === "removePart")).toBe(true);
      const ordered = createSoundPlayDeck(tasks, "course", () => 0.37);
      expect(ordered).toHaveLength(tasks.length);
      expect(ordered.filter(row => soundRoundStage(row) === "oddOnset")).toHaveLength(odd.length);
      expect(ordered.filter(row => soundRoundStage(row) === "removePart")).toHaveLength(removal.length);
      expect(soundRoundStage(ordered[0])).toBe("removePart");
    });
    it(`${language} retains the nine reviewed clip identities and excludes removed sources`, () => {
      const soundRounds = objectSoundRounds(language);
      expect(soundRounds).toHaveLength(expectedListeningClips.length);
      expect(soundRounds.map(round => round[3]?.clip).sort()).toEqual(expectedListeningClips);
      for (const round of soundRounds) {
        expect(round[3]?.clip).toBeTruthy();
        expect(excludedListeningClips).not.toContain(round[3]!.clip);
        for (const choice of round[2]) {
          const clip = objectSound(language, choice)?.clip;
          expect(expectedListeningClips).toContain(clip);
          expect(excludedListeningClips).not.toContain(clip);
        }
        expect(round[2]).toHaveLength(3);
        expect(new Set(round[2]).size).toBe(3);
      }
    });
  }
});
