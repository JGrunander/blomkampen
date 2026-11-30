import { describe, expect, it } from "vitest";
import { guidedRounds } from "../content/swedishListeningPath";
import { englishGuidedRounds } from "../content/englishListeningPath";
import { koreanEndingRounds } from "../content/koreanFinalSounds";
import { shortSoundPrompt } from "../content/soundPlayAdaptive";
import { questionForSoundRound, replayLabelForSoundRound } from "../content/soundPlayQuestionCopy";
import type { ContentLanguage } from "../content/validation";
import type { SoundPlayRound } from "../content/swedishSoundPlayWords";

// The spoken cue is deliberately absent from every visible task heading.
// Distinct spoken cues: 24 Swedish, 68 English, 22 Korean.
// English has 96 distinct cue/answer pairs, not 96 distinct cues.
// Response-button permutations are NOT new basic tasks.
const cases: readonly { language: ContentLanguage; rounds: SoundPlayRound[]; pattern: RegExp; base: number; heading: string; pairs?: number }[] = [
  { language: "sv", rounds: guidedRounds("ending"), pattern: /^Vilket ord slutar med samma ljud som (.+)\?$/u, base: 24, heading: "Vilket slutar med samma ljud?" },
  { language: "en", rounds: englishGuidedRounds("ending"), pattern: /^Which word ends with the same sound as (.+)\?$/u, base: 68, pairs: 96, heading: "Which ends with the same sound?" },
  { language: "ko", rounds: koreanEndingRounds(), pattern: /^‘([^’]+)’와 끝 받침 소리가 같은 낱말은 무엇일까요\?$/u, base: 22, heading: "끝소리가 같은 말은?" },
];

describe("Bornholmslek: last spoken sound, short playback", () => {
  for (const {language, rounds, pattern, base, heading, pairs} of cases) {
    it(language + " replays only the spoken cue in original and generated variants", () => {
      expect(new Set(rounds.map(round => round[0])).size).toBe(base);
      if (pairs !== undefined) {
        expect(new Set(rounds.map(round => JSON.stringify([round[0], round[1]]))).size).toBe(pairs);
      }
      for (const round of rounds) {
        const cue = round[0].match(pattern)?.[1];
        expect(cue).toBeTruthy();
        expect(shortSoundPrompt(round, language)).toBe(cue);
        // Exact generic copy is a stronger no-leak check: a cue such as
        // Swedish "slut" or Korean "말" can be a substring of the instruction.
        expect(questionForSoundRound(language, round, "ending")).toBe(heading);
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
