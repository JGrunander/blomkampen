import { describe, expect, it } from "vitest";
import { guidedRounds } from "../content/swedishListeningPath";
import { englishGuidedRounds } from "../content/englishListeningPath";
import { koreanEndingRounds } from "../content/koreanFinalSounds";
import { shortSoundPrompt } from "../content/soundPlayAdaptive";
import { questionForSoundRound, replayLabelForSoundRound } from "../content/soundPlayQuestionCopy";
import type { ContentLanguage } from "../content/validation";
import type { SoundPlayRound } from "../content/swedishSoundPlayWords";

// The spoken cue is deliberately absent from every visible task heading.
// These banks have 103 Swedish, 96 English and 22 Korean distinct source cues;
// response-button permutations are NOT new basic tasks.
const cases: readonly { language: ContentLanguage; rounds: SoundPlayRound[]; pattern: RegExp; base: number }[] = [
  { language: "sv", rounds: guidedRounds("ending"), pattern: /^Vilket ord slutar med samma ljud som (.+)\?$/u, base: 103 },
  { language: "en", rounds: englishGuidedRounds("ending"), pattern: /^Which word ends with the same sound as (.+)\?$/u, base: 96 },
  { language: "ko", rounds: koreanEndingRounds(), pattern: /^‘([^’]+)’와 끝 받침 소리가 같은 낱말은 무엇일까요\?$/u, base: 22 },
];

describe("Bornholmslek: last spoken sound, short playback", () => {
  for (const {language, rounds, pattern, base} of cases) {
    it(language + " replays only the spoken cue in original and generated variants", () => {
      expect(new Set(rounds.map(round => round[0])).size).toBe(base);
      for (const round of rounds) {
        const cue = round[0].match(pattern)?.[1];
        expect(cue).toBeTruthy();
        expect(shortSoundPrompt(round, language)).toBe(cue);
        expect(questionForSoundRound(language, round, "ending")).not.toContain(cue!);
        expect(replayLabelForSoundRound(language, round, "ending")).toBeTruthy();
      }
    });
    it(language + " refuses an unrecognised template rather than reading the entire question", () => {
      for (const round of rounds) {
        const malformed: SoundPlayRound = [round[0] + " EXTRA", round[1], round[2], round[3]];
        expect(shortSoundPrompt(malformed, language)).toBeUndefined();
      }
    });
  }
});
