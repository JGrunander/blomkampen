import { addedSwedishRounds } from "@/content/swedishSoundPlayAdditions";
import { addedEnglishRounds } from "@/content/englishSoundPlayAdditions";
import { APPROVED_OBJECT_SOUND_CLIPS, EXCLUDED_OBJECT_SOUND_CLIPS } from "./approvedObjectSoundClips";
import { describe, expect, it } from "vitest";
import { playableSoundRounds } from "../content/playableSoundRounds";
import { objectSoundRounds } from "../content/objectSoundPlay";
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
  { language: "sv", odd: [...swedishOddOnsetRounds, ...addedSwedishRounds("oddOnset")], removal: [...swedishRemovePartRounds, ...addedSwedishRounds("removePart")] },
  { language: "en", odd: [...englishOddOnsetRounds, ...addedEnglishRounds("oddOnset")], removal: [...englishRemovePartRounds, ...addedEnglishRounds("removePart")] },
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
      expect(playableSoundRounds(language, "oddOnset")).toEqual(odd);
      expect(playableSoundRounds(language, "removePart")).toEqual(removal);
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
    it(`${language} excludes natural weather and ticking sounds`, () => {
      const soundRounds = objectSoundRounds(language);
      expect(soundRounds).toHaveLength(APPROVED_OBJECT_SOUND_CLIPS.length);
      expect(soundRounds.map(round => round[3]?.clip).sort()).toEqual([...APPROVED_OBJECT_SOUND_CLIPS].sort());
      expect(playableSoundRounds(language, "listen")).toEqual(soundRounds);
      for (const round of soundRounds) {
        expect(round[3]?.clip).toBeTruthy();
        expect(EXCLUDED_OBJECT_SOUND_CLIPS).not.toContain(round[3]!.clip);
        expect(round[2]).toHaveLength(3);
        expect(new Set(round[2]).size).toBe(3);
      }
    });
  }
});
