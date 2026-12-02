import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { approvedSoundPlayBankEntries } from "../content/approvedSoundPlayBanks";
import { playableSoundRounds } from "../content/playableSoundRounds";
import { readApprovedSoundPlayBanks } from "../content/soundPlayBankRegistry";
import { createSoundPlayDeck } from "../content/soundRoundQueue";
import { soundTapReveal } from "../content/soundTapReveal";
import { tapRounds } from "../content/swedishListeningPath";

const modes = ["sentence", "syllables"] as const;
const fixturesEnabled = process.env.BLOMKAMPEN_TEST_COUNT_FIXTURES === "1";
const banks = modes.map(mode => JSON.parse(readFileSync(
  `docs/content-review/sound-play-pending/sv-${mode}-registry-prep-20261126.json`, "utf8"
)) as { status: string; mode: "sentence" | "syllables"; tasks: { id: string; spokenPrompt: string; answer: number; answerUnits: string[] }[] });
const ids = new Set(banks.flatMap(b => b.tasks.slice(0, 10).map(t => t.id)));

describe("Swedish count banks through the actual Vite glob loader", () => {
  it("keeps all 1000 source exercises pending and validates the real loader state", () => {
    for (const bank of banks) {
      expect(bank.status).toBe("pending-review");
      expect(bank.tasks).toHaveLength(500);
      expect(() => readApprovedSoundPlayBanks({ pending: bank }, () => false)).toThrow(/approved status/);
    }
    const loaded = approvedSoundPlayBankEntries.filter(e => ids.has(e.round[3]?.oralTaskId ?? ""));
    expect(loaded).toHaveLength(fixturesEnabled ? 20 : 0);
    expect(new Set(loaded.map(e => e.round[3]?.oralTaskId)).size).toBe(fixturesEnabled ? 20 : 0);
  });
  it.each(modes)("preserves legacy rounds and exact facit for %s", mode => {
    const bank = banks.find(b => b.mode === mode)!;
    const existing = tapRounds(mode);
    expect(existing).toHaveLength(mode === "sentence" ? 132 : 138);
    const rounds = playableSoundRounds("sv", mode);
    const deck = createSoundPlayDeck(rounds, mode, () => 0.41);
    expect(deck).toHaveLength(existing.length + (fixturesEnabled ? 10 : 0));
    for (const prior of existing) expect(rounds).toContainEqual(prior);
    for (const task of bank.tasks.slice(0, 10)) {
      const round = deck.find(r => r[3]?.oralTaskId === task.id);
      if (!fixturesEnabled) { expect(round).toBeUndefined(); continue; }
      expect(round).toBeDefined();
      expect(round![1]).toBe(String(task.answer));
      expect(round![3]).toMatchObject({ oralPrompt: task.spokenPrompt, taps: task.answer, answerUnits: task.answerUnits });
      expect(soundTapReveal(round!, "sv")).toMatchObject({ exactBreaks: true, parts: task.answerUnits });
    }
  });
  it("adds each test ID once to all/course, never to memory or another language", () => {
    for (const mode of ["all", "course"] as const) {
      const hits = createSoundPlayDeck(playableSoundRounds("sv", mode), mode, () => 0.41)
        .filter(r => ids.has(r[3]?.oralTaskId ?? ""));
      expect(hits).toHaveLength(fixturesEnabled ? 20 : 0);
      expect(new Set(hits.map(r => r[3]?.oralTaskId)).size).toBe(fixturesEnabled ? 20 : 0);
    }
    for (const [language, mode] of [["sv", "memory"], ["en", "all"], ["fi", "all"]] as const)
      expect(playableSoundRounds(language, mode).some(r => ids.has(r[3]?.oralTaskId ?? ""))).toBe(false);
  });
});
