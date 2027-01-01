// @vitest-environment jsdom
import { Blob as NodeBlob } from "node:buffer";
import QRCode from "qrcode";
import { beforeEach, expect, it, vi } from "vitest";
import { chosenClue, decodeSharedWordlist, entryIssue, pupilCanSwitchClues, sharedStudentUrl, toWordData, type ClueChoice, type Wordlist } from "@/utils/teacherWordlists";
import { completeTeacherWord, teacherCatalogEntries } from "@/utils/teacherCatalog";

beforeEach(() => {
  vi.stubGlobal("Blob", NodeBlob);
  vi.stubGlobal("window", { location: { origin: "https://blomkampen.joakimgrunander.workers.dev" } });
});
/** Real words from the whole bank, with the clues a teacher gets when picking them. */
const readyMade = (lang: "sv" | "en", count: number, hintDifficulty: ClueChoice = "easy"): Wordlist => {
  const all = teacherCatalogEntries(lang).map(e => completeTeacherWord({ word: e.displayWord }, lang, lang)).filter(w => w.vagueHint && !entryIssue(w, lang));
  const words = Array.from({ length: count }, (_, i) => all[i * Math.floor(all.length / count)]);
  return { id: "x", name: "Veckans glosor", lang, hintLang: lang, hintDifficulty, letterHelp: true, silhouetteHelp: true, allowDifficultyChange: false, words, createdAt: 1 };
};
const open = (url: string) => decodeSharedWordlist(new URLSearchParams(new URL(url).hash.slice(1)).get("lista")!);
const fits = (url: string) => { try { QRCode.create(url, { errorCorrectionLevel: "L" }); return true; } catch { return false; } };

for (const lang of ["sv", "en"] as const) for (const clue of ["easy", "hard"] as const)
  it(`fits thirty ready-made words with one clue each in a QR code: ${lang}, ${clue}`, async () => {
    const list = readyMade(lang, 30, clue), url = await sharedStudentUrl(list);
    expect(fits(url)).toBe(true);
    const shared = (await open(url))!;
    expect(shared).toMatchObject({ hintDifficulty: clue, letterHelp: true, silhouetteHelp: true });
    // The pupil sees exactly the clue that the teacher chose, for every word.
    expect(toWordData(shared).map(w => [w.word, clue === "hard" ? w.vagueHint : w.hint]))
      .toEqual(toWordData(list).map(w => [w.word, clue === "hard" ? w.vagueHint : w.hint]));
  });

it("keeps both clues when chance decides or the choices are mixed", async () => {
  const chance = readyMade("sv", 3, "random");
  expect(toWordData((await open(await sharedStudentUrl(chance)))!)).toEqual(toWordData({ ...chance, words: chance.words.map(w => ({ ...w, clue: "random" as const })) }));
  const mixed = readyMade("sv", 3);
  mixed.words[0] = { ...mixed.words[0], clue: "hard" };
  const shared = (await open(await sharedStudentUrl(mixed)))!;
  expect(shared.mixedClues).toBe(true);
  expect(shared.words.map(w => w.hint)).toEqual(mixed.words.map(w => chosenClue(w, mixed) === "hard" ? w.vagueHint : w.hint));
});

it("still shares a very long vague clue", async () => {
  const list = readyMade("sv", 2, "hard");
  list.words[0] = { ...list.words[0], vagueHint: "lång ".repeat(70) };
  expect(toWordData((await open(await sharedStudentUrl(list)))!)[0].vagueHint).toBe(list.words[0].vagueHint);
});

it("packs a list of fifty words tighter for the QR code, also for an older iPad", async () => {
  for (const lang of ["sv", "en"] as const) {
    const list = readyMade(lang, 50), link = await sharedStudentUrl(list), packed = await sharedStudentUrl(list, true);
    expect(fits(link)).toBe(false);
    expect(fits(packed)).toBe(true);
    const usual = await open(link);
    expect(usual!.words).toHaveLength(50);
    const same = { ...usual, createdAt: expect.any(Number) };
    expect(await open(packed)).toEqual(same);
    vi.stubGlobal("DecompressionStream", undefined);
    expect(await open(packed)).toEqual(same);
    vi.unstubAllGlobals();
    vi.stubGlobal("Blob", NodeBlob);
    vi.stubGlobal("window", { location: { origin: "https://blomkampen.joakimgrunander.workers.dev" } });
  }
  expect(await decodeSharedWordlist("j.H4sIAAAA")).toBeNull();
});

it("sends both clues only when the pupil may change and every word has two", async () => {
  const ready = readyMade("sv", 25), few = ready.words.slice(0, 3);
  for (const clue of ["easy", "hard"] as const) {
    const list = { ...ready, hintDifficulty: clue, allowDifficultyChange: true };
    const url = await sharedStudentUrl(list, true), shared = (await open(url))!;
    expect(fits(url)).toBe(true);
    expect(shared).toMatchObject({ hintDifficulty: clue, allowDifficultyChange: true });
    expect(toWordData(shared).map(w => [w.hint, w.vagueHint])).toEqual(toWordData(list).map(w => [w.hint, w.vagueHint]));
  }
  // Every word ticked as vague is the same choice as a vague list.
  const ticked = { ...ready, words: few, allowDifficultyChange: true };
  ticked.words = ticked.words.map(w => ({ ...w, clue: "hard" as const }));
  const all = (await open(await sharedStudentUrl(ticked)))!;
  expect(all.hintDifficulty).toBe("hard");
  expect(pupilCanSwitchClues(all)).toBe(true);
  // One word of the teacher's own, with a single clue: nothing to switch to.
  const own = { ...ticked, words: [...few, { word: "SOL", hint: "Lyser på dagen." }] };
  expect(pupilCanSwitchClues((await open(await sharedStudentUrl(own)))!)).toBe(false);
  // Locked lists keep the short link.
  expect(pupilCanSwitchClues((await open(await sharedStudentUrl({ ...ready, words: few })))!)).toBe(false);
}, 20000);
