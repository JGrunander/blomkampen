import { afterEach, expect, it, vi } from "vitest";
import published from "@/content/published.json";
import { needsWholeBank } from "@/content/wholeBank";
import { STARTING_LANGUAGES } from "../../scripts/split-vocabulary";

afterEach(() => { vi.doUnmock("@/content/published.json"); vi.resetModules(); });

it("fetches the other languages everywhere except where players choose between Swedish and English", () => {
  const at = (hostname: string, pathname: string) => needsWholeBank({ hostname, pathname });
  expect(at("bkse.pages.dev", "/")).toBe(false);
  expect(at("bkse.pages.dev", "/dela/svenska/engelska")).toBe(false);
  expect(at("bkse.pages.dev", "/larare")).toBe(false);
  expect(at("bkse.pages.dev", "/spela")).toBe(false);
  expect(at("bkse.pages.dev", "/ovningar")).toBe(true);
  expect(at("localhost", "/")).toBe(true);
  expect(at("blomkampen.joakimgrunander.workers.dev", "/dela/svenska/engelska")).toBe(true);
});

it("gives the same bank whether the languages come together or afterwards", async () => {
  const whole = (await import("@/content/runtime")).publishedCatalog;
  vi.resetModules();
  const isStart = (entry: { language: string }) => STARTING_LANGUAGES.includes(entry.language);
  vi.doMock("@/content/published.json", () => ({ default: { ...published, entries: published.entries.filter(isStart) } }));
  const late = await import("@/content/runtime");
  expect(late.publishedWords("fr")).toHaveLength(0);
  expect(late.publishedWords("sv").length).toBeGreaterThan(1300);
  const rest = published.entries.flatMap((entry, index) => isStart(entry) ? [] : [{ entry, index }]);
  late.addEntries(rest.map(item => item.index), rest.map(item => item.entry) as never);
  // A second call changes nothing.
  late.addEntries(rest.map(item => item.index), rest.map(item => item.entry) as never);
  expect(late.publishedCatalog.entries.map(entry => entry.entryId)).toEqual(whole.entries.map(entry => entry.entryId));
  expect(JSON.stringify(late.publishedCatalog)).toBe(JSON.stringify(whole));
  expect(late.publishedWords("fr").length).toBeGreaterThan(1000);
});

it("needs no other language for a clue in the Swedish and English game", async () => {
  const { sharedEditionWords } = await import("@/content/categoryMenu");
  const { getHintInLanguage } = await import("@/utils/hintLanguageHelper");
  const clues = () => (["sv", "en"] as const).flatMap(word => (["sv", "en"] as const).flatMap(clue =>
    sharedEditionWords(word).map(item => JSON.stringify(getHintInLanguage(item, word, clue)))));
  const whole = clues();
  const { publishedCatalog } = await import("@/content/runtime");
  publishedCatalog.entries.splice(0, publishedCatalog.entries.length, ...publishedCatalog.entries.filter(entry => STARTING_LANGUAGES.includes(entry.language)));
  expect(clues()).toEqual(whole);
});
