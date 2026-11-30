import { describe, expect, it } from "vitest";
import { guidedRounds } from "../content/swedishListeningPath";
import { englishCountSource, englishGuidedRounds } from "../content/englishListeningPath";
import { koreanEndingRounds } from "../content/koreanFinalSounds";
import { shortSoundPrompt } from "../content/soundPlayAdaptive";
import { questionForSoundRound, replayLabelForSoundRound } from "../content/soundPlayQuestionCopy";
import type { ContentLanguage } from "../content/validation";
import type { SoundPlayRound } from "../content/swedishSoundPlayWords";

// The spoken cue is deliberately absent from every visible task heading.
// These banks have 24 Swedish, 96 English and 22 Korean source tasks;
// response-button permutations are NOT new basic tasks.
const cases: readonly { language: ContentLanguage; rounds: SoundPlayRound[]; pattern: RegExp; base: number; heading: string }[] = [
  { language: "sv", rounds: guidedRounds("ending"), pattern: /^Vilket ord slutar med samma ljud som (.+)\?$/u, base: 24, heading: "Vilket slutar med samma ljud?" },
  { language: "en", rounds: englishGuidedRounds("ending"), pattern: /^Which word ends with the same sound as (.+)\?$/u, base: 96, heading: "Which ends with the same sound?" },
  { language: "ko", rounds: koreanEndingRounds(), pattern: /^‘([^’]+)’와 끝 받침 소리가 같은 낱말은 무엇일까요\?$/u, base: 22, heading: "끝소리가 같은 말은?" },
];

describe("Bornholmslek: last spoken sound, short playback", () => {
  for (const {language, rounds, pattern, base, heading} of cases) {
    it(language + " replays only the spoken cue in original and generated variants", () => {
      // English reuses some spoken cues with different correct pictured answers.
      const taskKeys = rounds.map(round => language === "en" ? JSON.stringify([round[0], round[1]]) : round[0]);
      expect(new Set(taskKeys).size).toBe(base);
      if (language === "en") expect(new Set(rounds.map(round => round[0])).size).toBe(68);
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


describe("English last sounds: shell ends in /l/", () => {
  it("uses a matching spoken cue and never offers shell as another /l/ answer", () => {
    const source = englishCountSource;
    const finals: Record<string, string> = source.finalSounds;
    expect(finals.shell).toBe("l");
    const shell = source.ending.filter(row => row.answer === "shell");
    expect(shell).toHaveLength(1);
    expect(shell[0]).toMatchObject({ cue: "well", finalSound: "l" });
    const rows = new Map(source.ending.map(row => [JSON.stringify([row.cue, row.answer]), row.finalSound]));
    const rounds = englishGuidedRounds("ending");
    expect(rows.size).toBe(96);
    expect(rounds).toHaveLength(1096);
    expect(new Set(rounds.map(([q, a, options]) => JSON.stringify([q, a, [...options].sort()]))).size).toBe(1096);
    for (const [question, answer, options] of rounds) {
      const cue = question.match(/^Which word ends with the same sound as (.+)\?$/u)?.[1];
      const expected = rows.get(JSON.stringify([cue, answer]));
      expect(expected).toBeTruthy();
      expect(finals[answer]).toBe(expected);
      expect(options.every(word => Boolean(finals[word]))).toBe(true);
      expect(options.filter(word => finals[word] === expected)).toEqual([answer]);
    }
  });
});
