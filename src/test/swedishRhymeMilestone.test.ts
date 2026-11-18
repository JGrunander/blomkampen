import {describe,expect,it} from "vitest";
import {soundPlayPictures,soundPlayRounds} from "../content/swedishSoundPlayWords";
import {shortSoundPrompt} from "../content/soundPlayAdaptive";

// Twelve independent spoken target/answer pairs; swaps and distractor
// combinations are never counted as new base exercises.
const newPairs = [
  ["fisk", "disk"],
  ["strand", "brand"],
  ["trumma", "summa"],
  ["penna", "känna"],
  ["lampa", "trampa"],
  ["cykel", "nyckel"],
  ["gås", "lås"],
  ["kanin", "fin"],
  ["raket", "paket"],
  ["panda", "landa"],
  ["tiger", "stiger"],
  ["korg", "torg"],
] as const;
describe("Bornholmslek sv Hitta rim – first 50 individual answer targets", () => {
  const base = soundPlayRounds.filter(([question]) => question.startsWith("Vad rimmar på "));
  it("has 50 unique pictured correct answers", () => {
    expect(new Set(base.map(([, answer]) => answer)).size).toBe(50);
    expect(new Set(newPairs.map(([answer]) => answer)).size).toBe(12);
    expect(new Set(newPairs.map(([, cue]) => cue)).size).toBe(12);
  });
  it("keeps the spoken clue separate and all three pictures distinct", () => {
    for (const [answer,cue] of newPairs) {
      const matches=base.filter(([question,word]) => word===answer && question===`Vad rimmar på ${cue}?`);
      expect(matches,answer).toHaveLength(1);
      const round=matches[0];
      expect(shortSoundPrompt(round,"sv")).toBe(cue);
      expect(round[2]).toHaveLength(3);
      expect(round[2].filter(word=>word===answer)).toEqual([answer]);
      expect(new Set(round[2]).size).toBe(3);
      const images=round[2].map(word=>soundPlayPictures[word]);
      expect(images.every(Boolean)).toBe(true);
      expect(new Set(images).size).toBe(3);
    }
  });
});
