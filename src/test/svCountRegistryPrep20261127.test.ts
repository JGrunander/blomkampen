// Full Swedish count-bank route regression. Approval is simulated in this test only.
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { readApprovedSoundPlayBanks } from "../content/soundPlayBankRegistry";
import { playableSoundRounds } from "../content/playableSoundRounds";
import { createSoundPlayDeck, soundRoundStage } from "../content/soundRoundQueue";
import { soundTapReveal } from "../content/soundTapReveal";
import { tapRounds } from "../content/swedishListeningPath";

const fixtures = vi.hoisted(() => ({
  paths: [
    "docs/content-review/sound-play-pending/sv-sentence-registry-prep-20261126.json",
    "docs/content-review/sound-play-pending/sv-syllables-registry-prep-20261126.json",
  ],
}));
vi.mock("../content/approvedSoundPlayBanks", async () => {
  const { readFileSync } = await import("node:fs");
  const { readApprovedSoundPlayBanks } = await import("../content/soundPlayBankRegistry");
  return { approvedSoundPlayBankEntries: readApprovedSoundPlayBanks(
    Object.fromEntries(fixtures.paths.map(p => [p, { ...JSON.parse(readFileSync(p, "utf8")), status: "approved" }])),
    () => false,
  ) };
});

const banks = fixtures.paths.map(p => JSON.parse(readFileSync(p, "utf8")) as {
  status: string; mode: "sentence" | "syllables";
  tasks: { id: string; spokenPrompt: string; answer: number; answerUnits: string[] }[];
});

describe("Swedish pending count registry, complete source banks", () => {
  it("rejects every pending bank outside the simulated approval", () => {
    for (const bank of banks) {
      expect(bank.status).toBe("pending-review");
      expect(() => readApprovedSoundPlayBanks({ pending: bank }, () => false)).toThrow(/approved status/);
    }
  });

  it("preserves all existing tasks and all 500 unique new IDs per direct count mode", () => {
    for (const bank of banks) {
      const existing = tapRounds(bank.mode);
      const unit = bank.mode === "sentence" ? "ord" : "stavelser";
      expect(existing).toHaveLength(bank.mode === "sentence" ? 132 : 138);
      expect(bank.tasks).toHaveLength(500);
      const rounds = playableSoundRounds("sv", bank.mode);
      const deck = createSoundPlayDeck(rounds, bank.mode, () => 0.41);
      const byId = new Map(deck.filter(r => r[3]?.oralTaskId).map(r => [r[3]!.oralTaskId, r]));
      expect(deck).toHaveLength(existing.length + bank.tasks.length);
      expect(byId.size).toBe(500);
      for (const old of existing) expect(rounds).toContainEqual(old);
      for (const task of bank.tasks) {
        const r = byId.get(task.id)!;
        expect(r, task.id).toBeDefined();
        expect(r[1], task.id).toBe(String(task.answer));
        expect(r[3], task.id).toMatchObject({ taps: task.answer, unit, stage: bank.mode,
          oralPrompt: task.spokenPrompt.trim(), answerUnits: task.answerUnits });
        expect(soundRoundStage(r)).toBe(bank.mode);
        expect(soundTapReveal(r, "sv"), task.id).toMatchObject({
          exactBreaks: true, parts: task.answerUnits,
          countLabel: `${task.answer} ${bank.mode === "sentence" ? "ord" : task.answer === 1 ? "stavelse" : "stavelser"}`,
        });
      }
    }
  });

  it("puts all 1000 IDs once in mixed and stepwise queues, never in separate memory or another locale", () => {
    const ids = new Set(banks.flatMap(b => b.tasks.map(t => t.id)));
    for (const mode of ["all", "course"] as const) {
      const deck = createSoundPlayDeck(playableSoundRounds("sv", mode), mode, () => 0.41);
      const hits = deck.filter(r => ids.has(r[3]?.oralTaskId ?? ""));
      expect(hits).toHaveLength(1000);
      expect(new Set(hits.map(r => r[3]?.oralTaskId))).toEqual(ids);
      if (mode === "course") for (const bank of banks) {
        const counts = deck.filter(r => soundRoundStage(r) === bank.mode).map(r => r[3]!.taps!);
        expect(counts).toEqual([...counts].sort((a, b) => a - b));
      }
    }
    for (const [language, mode] of [["sv", "memory"], ["fi", "all"], ["en", "all"]] as const)
      expect(playableSoundRounds(language, mode).some(r => ids.has(r[3]?.oralTaskId ?? ""))).toBe(false);
  });
});
