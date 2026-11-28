import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { soundPlayModesFor } from "../content/soundPlayModes";
import { languageOptions } from "../content/languages";
import { readApprovedSoundPlayBanks, soundPlayBankKey } from "../content/soundPlayBankRegistry";
import { playableSoundRounds } from "../content/playableSoundRounds";
import { createSoundPlayDeck } from "../content/soundRoundQueue";
import { soundTapReveal } from "../content/soundTapReveal";
import { objectSound, objectSoundRounds } from "../content/objectSoundPlay";

const fixtures = vi.hoisted(() => {
  const task = { id: "sv-registry-test-001", spokenPrompt: "Räven springer fort.",
    answer: 3, answerUnits: ["Räven", "springer", "fort"] };
  const swedish = { schemaVersion: 1, status: "approved", id: "sv-registry-test",
    language: "sv", mode: "sentence", tasks: [task] };
  const finnish = { ...swedish, id: "fi-registry-test", language: "fi",
    tasks: [{ id: "fi-registry-test-001", spokenPrompt: "Kettu juoksee nopeasti.",
      answer: 3, answerUnits: ["Kettu", "juoksee", "nopeasti"] }] };
  const memory = { ...swedish, id: "sv-registry-memory-test", mode: "memory",
    tasks: [{ id: "sv-registry-memory-test-001", options: ["katt", "ros", "bil"],
      answer: "ros", sequence: ["katt", "ros", "bil"], position: 1 }] };
  return { task, swedish, finnish, memory };
});

vi.mock("../content/approvedSoundPlayBanks", async () => {
  const { readApprovedSoundPlayBanks } = await import("../content/soundPlayBankRegistry");
  return { approvedSoundPlayBankEntries: readApprovedSoundPlayBanks(
    { "sv.json": fixtures.swedish, "fi.json": fixtures.finnish, "memory.json": fixtures.memory }, () => false) };
});

describe("approved sound play banks", () => {
  const has = (id: string) => (round: ReturnType<typeof playableSoundRounds>[number]) => round[3]?.oralTaskId === id;
  const read = (bank: unknown) => readApprovedSoundPlayBanks({ "candidate.json": bank }, () => false);

  it("adds Swedish and Finnish to each real deck without another locale-specific import", () => {
    for (const language of ["sv", "fi"] as const) {
      const find = has(`${language}-registry-test-001`);
      expect(soundPlayModesFor(language).some(item => item.value === "sentence")).toBe(true);
      for (const mode of ["sentence", "all", "course"] as const) {
        const deck = createSoundPlayDeck(playableSoundRounds(language, mode), mode, () => 0.5);
        expect(deck.filter(find)).toHaveLength(1);
      }
      const round = playableSoundRounds(language, "sentence").find(find)!;
      expect(round[3]?.oralPrompt).toBe(fixtures[language === "sv" ? "swedish" : "finnish"].tasks[0].spokenPrompt);
      expect(soundTapReveal(round, language)).toMatchObject({ exactBreaks: true, parts: round[3]?.answerUnits });
      for (const { code } of languageOptions.filter(option => option.code !== language)) {
        expect(playableSoundRounds(code, "all").some(find)).toBe(false);
      }
    }
  });

  // Run on all four actual pending count banks. No approved JSON is written.
  it.each([
    ["sv", "sentence", "docs/content-review/sound-play-pending/sv-sentence-registry-prep-20261126.json", 500],
    ["sv", "syllables", "docs/content-review/sound-play-pending/sv-syllables-registry-prep-20261126.json", 500],
    ["fi", "sentence", "src/content/soundPlay/pending-review/fi-sentence-registry-prep-20261126.json", 128],
    ["fi", "syllables", "src/content/soundPlay/pending-review/fi-syllables-registry-prep-20261126.json", 50],
  ] as const)("preserves %s %s source units and rejects grouped or padded count units", (language, mode, path, count) => {
    type Task = { id: string; spokenPrompt: string; answer: number; answerUnits: string[] };
    const bank = JSON.parse(readFileSync(path, "utf8")) as {
      id: string; status: string; schemaVersion: number; language: string; mode: string; tasks: Task[];
    };
    expect(bank).toMatchObject({ language, mode, status: "pending-review" });
    expect(bank.tasks).toHaveLength(count);
    expect(() => read(bank)).toThrow(/approved status/);
    const approved = { ...bank, status: "approved" };
    const entries = read(approved);
    expect(entries).toHaveLength(count);
    const byId = new Map(entries.map(entry => [entry.round[3]?.oralTaskId, entry.round]));
    expect(byId.size).toBe(count);
    for (const task of bank.tasks) {
      const round = byId.get(task.id)!;
      expect(round[1], task.id).toBe(String(task.answer));
      expect(round[3]?.answerUnits, task.id).toEqual(task.answerUnits);
      expect(soundTapReveal(round, language), task.id).toMatchObject({
        exactBreaks: true, parts: task.answerUnits,
      });
      const reject = (candidate: Task) =>
        expect(() => read({ ...approved, tasks: [candidate] }), task.id).toThrow(/Invalid count/);
      if (mode === "sentence") {
        // Merging two adjacent words used to reconstruct the same sentence
        // while silently reducing the expected number of words.
        for (let i = 0; i + 1 < task.answerUnits.length; i++) {
          const units = [...task.answerUnits];
          units.splice(i, 2, units[i] + " " + units[i + 1]);
          reject({ ...task, answer: units.length, answerUnits: units });
        }
      } else {
        for (const space of [" ", "\t", "\u00a0"]) {
          const units = [...task.answerUnits];
          units[0] += space;
          reject({ ...task, spokenPrompt: units.join(""), answerUnits: units });
        }
      }
    }
  });


  it.each([
    ["fi", "src/content/soundPlay/pending-review/fi-oddOnset-registry-prep-20261126.json", 33],
    ["sv", "src/content/soundPlay/pending-review/sv-oddOnset-registry-prep-20261126.json", 97],
  ] as const)("rejects conflicting facit for the same %s odd-onset choices", (language, path, count) => {
    type Task = { id: string; answer: string; options: string[]; answerExplanation: string };
    const source = JSON.parse(readFileSync(path, "utf8")) as {
      id: string; language: string; mode: string; status: string; schemaVersion: number; tasks: Task[];
    };
    expect(source).toMatchObject({ language, mode: "oddOnset", status: "pending-review" });
    expect(source.tasks).toHaveLength(count);
    const bank = { ...source, status: "approved" };
    const rounds = read(bank);
    expect(rounds).toHaveLength(count);
    const byId = new Map(rounds.map(entry => [entry.round[3]?.oralTaskId, entry.round]));
    for (const task of source.tasks) {
      const round = byId.get(task.id)!;
      for (const wrong of task.options.filter(word => word !== task.answer)) {
        const conflicting = { ...task, id: task.id + "-conflict", answer: wrong, options: [...task.options].reverse() };
        const single = read({ ...bank, tasks: [conflicting] })[0].round;
        expect(soundPlayBankKey(single), task.id).toBe(soundPlayBankKey(round));
        expect(() => readApprovedSoundPlayBanks({
          "first.json": { ...bank, tasks: [task] },
          "second.json": { ...bank, id: bank.id + "-other", tasks: [conflicting] },
        }, () => false), task.id).toThrow(/Duplicate exercise/);
      }
    }
  });

  it("keeps positional memory out of mixed and step-by-step decks", () => {
    const find = has("sv-registry-memory-test-001");
    const deck = createSoundPlayDeck(playableSoundRounds("sv", "memory"), "memory", () => 0.25);
    expect(deck.find(find)).toMatchObject({ 3: { sequence: ["katt", "ros", "bil"], position: 1 } });
    expect(playableSoundRounds("sv", "middle").some(find)).toBe(true);
    for (const mode of ["all", "course", "sentence", "first", "last"] as const) {
      expect(playableSoundRounds("sv", mode).some(find)).toBe(false);
    }
  });

  it.each([
    ["sv", ["hjort", "ren", "bil"]],
    ["sv", ["korg", "svampkorg", "bil"]],
    ["en", ["cat", "cat face", "star"]],
  ] as const)("rejects overlapping %s picture families even when symbols differ", (language, words) => {
    const bank = { ...fixtures.memory, language, tasks: [{ ...fixtures.memory.tasks[0],
      options: [...words], answer: words[0], sequence: [words[0], words[2]], position: 0 }] };
    expect(() => read(bank)).toThrow(/option images/);
  });

  it.each([
    ["sv", ["hjort", "katt", "bil"]],
    ["en", ["cat", "boat", "star"]],
  ] as const)("retains distinct %s picture choices", (language, words) => {
    const bank = { ...fixtures.memory, language, tasks: [{ ...fixtures.memory.tasks[0],
      options: [...words], answer: words[0], sequence: [words[0], words[2]], position: 0 }] };
    expect(read(bank)).toHaveLength(1);
  });

  it.each(["sv", "en", "fi", "nb", "da", "de", "es", "fr", "sr", "zh-Hans", "ja", "ko"] as const)(
    "preserves reviewed %s listening choices and rejects confusable sound combinations", language => {
      const rounds = objectSoundRounds(language);
      const active = rounds.map(round => round[1]);
      const confusable = ["phone", "clock", "siren"].map(clip =>
        active.find(word => objectSound(language, word)?.clip === clip)!);
      const makeTask = (answer: string, options: string[], id: string) => ({
        id, answer, options, clip: objectSound(language, answer)!.clip,
      });
      const readListening = (tasks: ReturnType<typeof makeTask>[]) => readApprovedSoundPlayBanks(
        { "listen.json": { schemaVersion: 1, status: "approved", id: "listen-test", language, mode: "listen", tasks } },
        () => true, // Isolated semantic guard; real asset existence is checked by the build plugin.
      );
      expect(readListening(rounds.map((round, i) => makeTask(round[1], round[2], `safe-${i}`)))).toHaveLength(rounds.length);
      for (let i = 0; i < active.length; i++) {
        for (let j = i + 1; j < active.length; j++) {
          for (let k = j + 1; k < active.length; k++) {
            const options = [active[i], active[j], active[k]];
            if (options.filter(word => confusable.includes(word)).length < 2) continue;
            for (const answer of options) {
              expect(() => readListening([makeTask(answer, options, "confusable")])).toThrow(/Confusable listening sounds/);
            }
          }
        }
      }
    },
  );

  it("requires a real recording for phoneme synthesis and preserves its clip", () => {
    const task = { id: "sv-phoneme-recording-test", answer: "sol", options: ["sol", "mus", "säl"] };
    const bank = { ...fixtures.swedish, mode: "phonemes", tasks: [task] };
    const readPhonemes = (candidate: unknown) =>
      readApprovedSoundPlayBanks({ "phoneme.json": candidate }, clip => clip === "sol");
    for (const spokenPrompt of ["s … uː … l", "sol"]) {
      expect(() => readPhonemes({ ...bank, tasks: [{ ...task, spokenPrompt }] })).toThrow(/audio clip/);
    }
    expect(() => readPhonemes(bank)).toThrow(/audio clip/);
    expect(() => readPhonemes({ ...bank, tasks: [{ ...task, clip: "not-recorded" }] })).toThrow(/audio clip/);
    expect(readPhonemes({ ...bank, tasks: [{ ...task, clip: "sol" }] })).toMatchObject([
      { language: "sv", mode: "phonemes", round: ["", "sol", ["sol", "mus", "säl"], { clip: "sol", stage: "phonemes" }] },
    ]);
  });

  it.each([
    " sv-räv", "sv-räv ", "sv-\träv", "sv-räv\n",
    "sv-ra\u0308v", "sv-r\u200bäv", "sv-räv\u0000", "sv-räv\u00a0", "sv-räv\u202e",
  ])("rejects noncanonical bank and task IDs (%j)", id => {
    expect(() => read({ ...fixtures.swedish, id })).toThrow(/bank ID/);
    expect(() => read({ ...fixtures.swedish, tasks: [{ ...fixtures.task, id }] })).toThrow(/task ID/);
  });

  it("preserves canonical Unicode IDs and rejects aliases across distinct exercises", () => {
    const first = { ...fixtures.task, id: "sv-räv" };
    const second = { id: "sv-katt", spokenPrompt: "Katten sover.", answer: 2,
      answerUnits: ["Katten", "sover"] };
    const bank = { ...fixtures.swedish, id: "sv-räv-bank", tasks: [first] };
    expect(read(bank)[0].round[3]?.oralTaskId).toBe(first.id);
    expect(read({ ...bank, tasks: [first, second] })).toHaveLength(2);
    expect(() => read({ ...bank, tasks: [first, { ...second, id: first.id + " " }] }))
      .toThrow(/task ID/);
    expect(() => readApprovedSoundPlayBanks({
      "a.json": bank,
      "b.json": { ...bank, id: bank.id.normalize("NFD"), tasks: [second] },
    }, () => false)).toThrow(/bank ID/);
  });

  it.each([
    [{ ...fixtures.swedish, status: "draft" }, /approved status/],
    [{ ...fixtures.swedish, language: "is" }, /no activated game profile/],
    [{ ...fixtures.swedish, language: "ja" }, /Mode is unavailable/],
    [{ ...fixtures.swedish, tasks: [{ ...fixtures.task, answer: 4 }] }, /Invalid count/],
    [{ ...fixtures.swedish, tasks: [{ ...fixtures.task, answerUnits: ["Räven", "sover", "nu"] }] }, /Invalid count/],
    [{ ...fixtures.swedish, tasks: [fixtures.task, fixtures.task] }, /duplicate task ID/],
    [{ ...fixtures.swedish, tasks: [fixtures.task, { ...fixtures.task, id: "different-id" }] }, /Duplicate exercise/],
    [{ ...fixtures.memory, tasks: [{ ...fixtures.memory.tasks[0], position: 0 }] }, /Invalid memory/],
    [{ ...fixtures.memory, tasks: [{ ...fixtures.memory.tasks[0], options: ["katt", "ros", "ineligible"] }] }, /option images/],
    [{ ...fixtures.swedish, mode: "phonemes",
      tasks: [{ id: "clip", answer: "katt", options: ["katt", "ros", "bil"], clip: "missing-clip" }] }, /audio clip/],
  ])("rejects a bank that cannot be connected safely", (bank, reason) => {
    expect(() => read(bank)).toThrow(reason);
  });
});
