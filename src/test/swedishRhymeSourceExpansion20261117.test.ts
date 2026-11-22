import { describe, expect, it } from "vitest";
import {
  additionalSwedishRhymeSourceRounds,
  soundPlayPictures,
  soundPlayRoundMode,
  soundPlayRounds,
} from "../content/swedishSoundPlayWords";

const expected: readonly (readonly [string, string])[] = [
  ["luva", "duva"], ["stuga", "fluga"], ["sand", "hand"],
  ["landa", "panda"], ["sång", "ballong"], ["is", "gris"],
  ["hus", "ljus"], ["torg", "korg"], ["form", "orm"],
  ["horn", "torn"], ["hand", "strand"], ["plan", "svan"],
  ["kärna", "stjärna"], ["tåg", "våg"], ["köra", "öra"],
  ["läsa", "näsa"], ["hoppa", "soppa"], ["baka", "kaka"],
  ["Kalle", "nalle"], ["känna", "penna"], ["bred", "sked"],
  ["vink", "hink"], ["rund", "hund"], ["hörn", "björn"],
  // Second individually authored source cohort (14 new targets).
  ["mönster", "fönster"],
  ["rampa", "lampa"],
  ["rocka", "klocka"],
  ["äng", "säng"],
  ["paket", "raket"],
  ["kant", "elefant"],
  ["fin", "kanin"],
  ["mat", "tomat"],
  ["tango", "mango"],
  ["bäst", "häst"],
  ["svan", "banan"],
  ["summa", "trumma"],
  ["snabba", "krabba"],
  ["toffla", "våffla"],
  // November 22: source candidates, not proven spoken/public playable rounds.
  ["bo", "ko"],
  ["rök", "lök"],
  ["krok", "bok"],
  ["nål", "skål"],
  ["sil", "bil"],
  ["fyra", "myra"],
  ["ratt", "katt"],
  ["kjol", "sol"],
  ["natt", "hatt"],
  ["gråt", "båt"],
  ["macka", "jacka"],
  ["planka", "anka"],
];

describe("Swedish independent rhyme source expansion – November 17", () => {
  it("contains 50 different targets with individually chosen spoken cues", () => {
    expect(expected).toHaveLength(50);
    expect(additionalSwedishRhymeSourceRounds).toHaveLength(expected.length);
    expect(new Set(expected.map(([cue, word]) => cue + "|" + word)).size).toBe(expected.length);
    expect(new Set(expected.map(([, word]) => word)).size).toBe(expected.length);
    for (const [index, [cue, word]] of expected.entries()) {
      const [question, answer] = additionalSwedishRhymeSourceRounds[index];
      expect(question).toBe(`Vad rimmar på ${cue}?`);
      expect(answer).toBe(word);
      expect(soundPlayRoundMode(question)).toBe("rhyme");
    }
  });

  it("retains one unambiguous answer and three distinct existing pictures", () => {
    for (const [question, answer, choices] of additionalSwedishRhymeSourceRounds) {
      expect(question).toMatch(/^Vad rimmar på /);
      expect(choices).toHaveLength(3);
      expect(new Set(choices).size).toBe(3);
      expect(choices.filter(word => word === answer)).toHaveLength(1);
      expect(choices.every(word => Boolean(soundPlayPictures[word]))).toBe(true);
      expect(new Set(choices.map(word => soundPlayPictures[word])).size).toBe(3);
    }
  });

  it("keeps each authored rhyme exactly once in the draft branch bank", () => {
    for (const [question, answer] of additionalSwedishRhymeSourceRounds) {
      expect(soundPlayRounds.filter(([q, a]) => q === question && a === answer)).toHaveLength(1);
    }
  });
});
