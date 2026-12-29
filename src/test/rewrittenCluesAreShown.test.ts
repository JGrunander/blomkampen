import { expect, it } from "vitest";
import { publishedCatalog, publishedWords } from "@/content/runtime";
import { formatEntryHint } from "@/content/hintOrthography";
import { getHintInLanguage } from "@/utils/hintLanguageHelper";
import grammar from "../../content/source/clue-review-grammar-20261228.json";
import words from "../../content/source/clue-review-words-20261228.json";
import round3 from "../../content/source/clue-review-round3-20261229.json";

// 29 December 2026: 1 319 rewritten clues for sentences to complete were in the word bank, but the game
// still showed the shared clue they had replaced. This checks what the player sees, not what is saved.
it("shows every rewritten clue in the game", () => {
  type Row = { entryId: string; field: string; reviewed: string };
  const latest = new Map<string, Row>();
  for (const rows of [words, grammar, round3] as Row[][]) for (const row of rows) latest.set(row.entryId + ":" + row.field, row);
  const entries = new Map(publishedCatalog.entries.map(entry => [entry.entryId, entry]));
  const shown = new Map((["sv", "en"] as const).flatMap(language => publishedWords(language).map(word => [word.entryId, getHintInLanguage(word, language, language)] as const)));
  const old = [...latest.values()].filter(row => {
    const entry = entries.get(row.entryId)!, clue = shown.get(row.entryId);
    return clue && (row.field === "hint" ? clue.hint : clue.vagueHint) !== formatEntryHint(row.reviewed, entry, entry.language);
  });
  // These have a newer text of their own: film characters, the mother's brother and two British answer words.
  const newer = /^(?:pop\.image\.|shared\.extra\.uncle\.sv$|legacy\.en\.0(?:096|640)$)/;
  expect(old.filter(row => !newer.test(row.entryId)).map(row => row.entryId + " " + row.field)).toEqual([]);
});
