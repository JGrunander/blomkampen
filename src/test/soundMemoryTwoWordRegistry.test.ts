import { describe, expect, it, vi } from "vitest";
import pending from "../../docs/content-review/sound-play-pending/sv-memory-two-word-registry-prep-20261126.json";
import { soundMemoryPosition } from "../content/soundMemoryPosition";
import { readApprovedSoundPlayBanks, soundPlayBankRounds } from "../content/soundPlayBankRegistry";
import { shortSoundPrompt } from "../content/soundPlayAdaptive";
import { questionForSoundRound } from "../content/soundPlayQuestionCopy";
import { createSoundPlayDeck } from "../content/soundRoundQueue";
import { playableSoundRounds } from "../content/playableSoundRounds";

vi.mock("../content/approvedSoundPlayBanks", async () => {
  const { readApprovedSoundPlayBanks } = await import("../content/soundPlayBankRegistry");
  const { default: bank } = await import("../../docs/content-review/sound-play-pending/sv-memory-two-word-registry-prep-20261126.json");
  return { approvedSoundPlayBankEntries: readApprovedSoundPlayBanks({
    "two.json": { ...bank, status: "approved" },
  }, () => false) };
});

const read = (bank: unknown) => readApprovedSoundPlayBanks({ "fixture.json": bank }, () => false);
const bank = { ...pending, status: "approved" };
const ids = new Set(pending.tasks.map(task => task.id));

describe("two-word positional memory (approval simulated only in tests)", () => {
  it("keeps all 100 source IDs, exact answer, cue order and correct first/last copy", () => {
    expect(() => read(pending)).toThrow(/approved status/);
    const entries = read(bank);
    expect(entries).toHaveLength(100);
    expect(ids.size).toBe(100);
    for (const entry of entries) {
      const r = entry.round;
      const source = pending.tasks.find(t => t.id === r[3]?.oralTaskId)!;
      expect(r[1]).toBe(source.answer);
      expect(r[2]).toEqual(source.options);
      expect(shortSoundPrompt(r, "sv")).toBe(source.sequence.join(" … "));
      expect(questionForSoundRound("sv", r, "memory")).toBe(source.position === 0
        ? "Vilket ord hörde du först?" : "Vilket ord hörde du sist?");
    }
    expect(soundPlayBankRounds(entries, "sv", "first")).toHaveLength(pending.tasks.filter(t => t.position === 0).length);
    expect(soundPlayBankRounds(entries, "sv", "last")).toHaveLength(pending.tasks.filter(t => t.position === 1).length);
    expect(soundPlayBankRounds(entries, "sv", "middle")).toHaveLength(0);
  });
  it("retains positional memory in the actual deck, not mixed, course or another locale", () => {
    const own = (mode: Parameters<typeof playableSoundRounds>[1]) =>
      playableSoundRounds("sv", mode).filter(r => ids.has(r[3]?.oralTaskId ?? ""));
    expect(createSoundPlayDeck(playableSoundRounds("sv", "memory"), "memory", () => 0.5)
      .filter(r => ids.has(r[3]?.oralTaskId ?? ""))).toHaveLength(100);
    expect(own("first").length + own("last").length).toBe(100);
    for (const mode of ["middle", "all", "course"] as const) expect(own(mode)).toHaveLength(0);
    expect(playableSoundRounds("fi", "memory").some(r => ids.has(r[3]?.oralTaskId ?? ""))).toBe(false);
  });
  it("preserves three-word middle and last and rejects invalid positions/lengths", () => {
    expect([0,1,2].map(p => soundMemoryPosition(3,p))).toEqual(["first","middle","last"]);
    expect(soundMemoryPosition(2,1)).toBe("last");
    expect(soundMemoryPosition(2,2)).toBeUndefined();
    expect(soundMemoryPosition(4,3)).toBeUndefined();
    const t = pending.tasks[0];
    for (const task of [{...t,position:2}, {...t,sequence:[t.answer,t.answer]},
      {...t,sequence:[t.answer]}, {...t,position: t.position === 0 ? 1 : 0}]) {
      expect(() => read({...bank,tasks:[task]})).toThrow(/Invalid memory/);
    }
    const last = pending.tasks.find(t => t.position === 1)!;
    expect(() => read({...bank,mode:"middle",tasks:[last]})).toThrow();
    // First/middle/last are internal positional filters, not standalone Swedish menu entries.
    expect(() => read({...bank,mode:"last",tasks:[last]})).toThrow(/Mode is unavailable/);
    expect(soundPlayBankRounds(read({...bank,tasks:[last]}), "sv", "last")).toHaveLength(1);
    const three = {id:"three-word-regression", answer:"ros",options:["katt","ros","bil"],sequence:["katt","ros","bil"],position:1};
    const [entry] = read({...bank,tasks:[three]});
    expect(questionForSoundRound("sv",entry.round,"memory")).toBe("Vilket ord hörde du i mitten?");
    expect(shortSoundPrompt(entry.round,"sv")).toBe("katt … ros … bil");
  });
});
