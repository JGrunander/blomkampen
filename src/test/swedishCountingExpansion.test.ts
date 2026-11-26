import { describe, expect, it } from "vitest";
import { playableSoundRounds } from "../content/playableSoundRounds";
import { soundTapReveal } from "../content/soundTapReveal";
import { createSoundPlayDeck } from "../content/soundRoundQueue";
import { swedishCountingExpansion } from "../content/swedishCountingExpansion";
import {
  additionalSwedishSentences,
  additionalSwedishSyllables,
} from "../content/swedishListeningExpansion20261112";
import { swedishSentenceCounts, swedishSyllableCounts } from "../content/swedishListeningPath";

const key = (text: string) => text.normalize("NFC").trim().toLocaleLowerCase("sv");
const modes = [
  ["sentence", [...swedishSentenceCounts, ...additionalSwedishSentences]],
  ["syllables", [...swedishSyllableCounts, ...additionalSwedishSyllables]],
] as const;

describe("Swedish count and clap banks", () => {
  for (const [mode, original] of modes) {
    it(`serves each new ${mode} exercise once while preserving the original questions`, () => {
      const bank = swedishCountingExpansion[mode];
      const rounds = playableSoundRounds("sv", mode);
      const originalKeys = new Set(original.map(([text]) => key(text)));
      const sourceById = new Map(bank.map(source => [source.id, source]));
      const roundsById = new Map(rounds.flatMap(round => {
        const id = round[3]?.oralTaskId;
        return id ? [[id, round] as const] : [];
      }));

      expect(bank).toHaveLength(500);
      expect(sourceById.size).toBe(bank.length);
      expect(roundsById.size).toBe(bank.length);
      expect(rounds).toHaveLength(originalKeys.size + bank.length);
      expect(new Set(rounds.map(round => key(round[0]))).size).toBe(rounds.length);
      expect(rounds.slice(0, originalKeys.size).map(([text, count]) => [key(text.slice(0, -1)), count]))
        .toEqual([...new Map(original.map(([text, count]) => [key(text), String(count)]))]);
      for (const source of bank) {
        const round = roundsById.get(source.id);
        expect(round, source.id).toBeDefined();
        if (!round) throw new Error(`Missing round ${source.id}`);
        expect(round[1], source.id).toBe(String(source.correctCount));
        expect(round[3]?.taps, source.id).toBe(source.correctCount);
        expect(round[3]?.spokenSegments, source.id).toBeUndefined();
        expect(soundTapReveal(round, "sv"), source.id).toMatchObject({
          exactBreaks: true,
          parts: source.spokenUnits,
          spokenText: source.spokenText,
        });
      }
    });

    it(`includes the ${mode} expansion in mixed and progressive practice`, () => {
      for (const practice of ["all", "course"] as const) {
        const deck = createSoundPlayDeck(playableSoundRounds("sv", practice), practice, () => 0.5);
        const ids = new Set(deck.map(round => round[3]?.oralTaskId));
        expect(swedishCountingExpansion[mode].every(source => ids.has(source.id))).toBe(true);
      }
    });
  }
});
