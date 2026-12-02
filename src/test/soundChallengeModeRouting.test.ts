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
    it(`${language} preserves the nine active sound identities and excludes weather, ticking and knocking`, () => {
      const soundRounds = objectSoundRounds(language);
      const active = ["phone", "piano", "drum", "clock", "flute", "siren", "engine", "guitar", "dog"];
      expect(soundRounds).toHaveLength(active.length);
      expect(soundRounds.map(round => round[3]?.clip)).toEqual(active);
      expect(playableSoundRounds(language, "listen")).toEqual(soundRounds);
      const alarmFamily = ["phone", "clock", "siren"];
      for (const round of soundRounds) {
        expect(round[3]?.stage).toBe("listen");
        expect(objectSound(language, round[1])?.clip).toBe(round[3]?.clip);
        expect(round[2]).toHaveLength(3);
        expect(new Set(round[2]).size).toBe(3);
        expect(round[2]).toContain(round[1]);
        const clips = round[2].map(word => objectSound(language, word)?.clip);
        expect(clips.every(clip => clip !== undefined && active.includes(clip))).toBe(true);
        expect(clips.filter(clip => clip !== undefined && alarmFamily.includes(clip)).length).toBeLessThanOrEqual(1);
      }
    });
  }
});
