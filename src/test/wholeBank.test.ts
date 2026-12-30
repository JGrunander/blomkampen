import { expect, it } from "vitest";
import published from "@/content/published.json";
import { publishedCatalog, wholeBank } from "@/content/runtime";
import { sharedEditionWords } from "@/content/categoryMenu";
import { getHintInLanguage } from "@/utils/hintLanguageHelper";
import { needsOtherLanguages, otherLanguages, startingBank, STARTING_LANGUAGES } from "../../scripts/split-vocabulary";

it("fetches the other languages everywhere except where players choose between Swedish and English", () => {
  for (const path of ["/", "/dela/svenska/engelska", "/larare", "/spela"]) expect(needsOtherLanguages("bkse.pages.dev", path), path).toBe(false);
  for (const path of ["/ovningar", "/oversikt", "/lander"]) expect(needsOtherLanguages("bkse.pages.dev", path), path).toBe(true);
  expect(needsOtherLanguages("127.0.0.1", "/")).toBe(true);
  expect(needsOtherLanguages("blomkampen.joakimgrunander.workers.dev", "/dela/svenska/engelska")).toBe(true);
});

it("gives the same bank in the same order when the two files are put together", () => {
  const start = startingBank(published), rest = otherLanguages(published);
  expect(new Set(start.entries.map(entry => entry.language))).toEqual(new Set(STARTING_LANGUAGES));
  expect(rest.entries.length).toBeGreaterThan(10000);
  expect(JSON.stringify(wholeBank(start as never, rest as never))).toBe(JSON.stringify(published));
  expect(wholeBank(start as never, undefined)).toBe(start);
});

it("needs no other language for a clue in the Swedish and English game", () => {
  const clues = () => (["sv", "en"] as const).flatMap(word => (["sv", "en"] as const).flatMap(clue =>
    sharedEditionWords(word).map(item => JSON.stringify(getHintInLanguage(item, word, clue)))));
  const whole = clues(), entries = [...publishedCatalog.entries];
  try {
    publishedCatalog.entries.splice(0, entries.length, ...entries.filter(entry => STARTING_LANGUAGES.includes(entry.language)));
    expect(clues()).toEqual(whole);
  } finally { publishedCatalog.entries.splice(0, publishedCatalog.entries.length, ...entries); }
});
