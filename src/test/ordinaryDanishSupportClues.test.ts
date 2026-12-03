import { expect, it } from "vitest";
import { publishedWords } from "@/content/runtime";
import { getHintInLanguage } from "@/utils/hintLanguageHelper";

const cases = [
  ["danish.vocabulary.0096", "SLIK", "de", "hint", "Kleine Leckereien aus Zucker, oft einzeln verpackt."],
  ["danish.vocabulary.0106", "DRUE", "en", "vagueHint", "It can be enjoyed fresh from a bunch or dried into a sweet snack."],
  ["danish.vocabulary.0273", "FRIKVARTER", "fr", "hint", "Court moment entre deux cours où les élèves peuvent se détendre ou jouer."],
  ["danish.color.legacy.sv.0084", "OLIVENGRØN", "de", "hint", "Ein gedämpfter gelbgrüner Farbton."],
] as const;

const words = publishedWords("da");

it.each(cases)("%s retains %s and resolves the reviewed %s clue", (id, answer, language, field, expected) => {
  const word = words.find((entry) => entry.entryId === id);
  expect(word?.word).toBe(answer);
  if (!word) throw new Error(`Missing Danish game entry: ${id}`);
  const clues = getHintInLanguage(word, "da", language);
  expect(clues.translationAvailable).toBe(true);
  expect(clues[field]).toBe(expected);
});
