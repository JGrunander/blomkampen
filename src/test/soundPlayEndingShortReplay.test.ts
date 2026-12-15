import { describe, expect, it } from "vitest";
import { guidedRounds } from "../content/swedishListeningPath";
import { englishGuidedRounds } from "../content/englishListeningPath";
import { koreanEndingRounds } from "../content/koreanFinalSounds";
import { shortSoundPrompt } from "../content/soundPlayAdaptive";
import { questionForSoundRound, replayLabelForSoundRound } from "../content/soundPlayQuestionCopy";
import type { ContentLanguage } from "../content/validation";
import type { SoundPlayRound } from "../content/swedishSoundPlayWords";

// The spoken cue is deliberately absent from every visible task heading.
// These banks have 146 Swedish, 68 English and 22 Korean distinct source cues;
// Swedish: 24 legacy + 107 prior reviewed + 14 explicitly selected #397 rest IDs + 1 follow-up.
// English has 96 distinct cue/answer pairs (some cues have different correct pictures).
// response-button permutations are NOT new basic tasks.
const cases: readonly { language: ContentLanguage; rounds: SoundPlayRound[]; pattern: RegExp; base: number; pairs: number; heading: string }[] = [
  { language: "sv", rounds: guidedRounds("ending"), pattern: /^Vilket ord slutar med samma ljud som (.+)\?$/u, base: 24 + 107 + 14 + 1, pairs: 24 + 107 + 14 + 1, heading: "Vilket slutar med samma ljud?" },
  { language: "en", rounds: englishGuidedRounds("ending"), pattern: /^Which word ends with the same sound as (.+)\?$/u, base: 68, pairs: 96, heading: "Which ends with the same sound?" },
  { language: "ko", rounds: koreanEndingRounds(), pattern: /^‘([^’]+)’와 끝 받침 소리가 같은 낱말은 무엇일까요\?$/u, base: 22, pairs: 22, heading: "끝소리가 같은 말은?" },
];

describe("Bornholmslek: last spoken sound, short playback", () => {
  for (const {language, rounds, pattern, base, pairs, heading} of cases) {
    it(language + " replays only the spoken cue in original and generated variants", () => {
      expect(new Set(rounds.map(round => round[0])).size).toBe(base);
      expect(new Set(rounds.map(round => JSON.stringify([round[0],round[1]]))).size).toBe(pairs);
      for (const round of rounds) {
        const cue = round[0].match(pattern)?.[1];
        expect(cue).toBeTruthy();
        expect(shortSoundPrompt(round, language)).toBe(cue);
        // Exact static heading prevents cue interpolation even when a cue is a substring
        // of a normal instruction word (sv slut/slutar; ko 말/말은).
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
