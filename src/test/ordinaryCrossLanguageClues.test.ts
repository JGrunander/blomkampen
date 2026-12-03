import { expect, it } from "vitest";
import { publishedWords } from "@/content/runtime";
import { getHintInLanguage } from "@/utils/hintLanguageHelper";
import { gameplayWordLevel } from "@/utils/wordLevels";

it("keeps the original Swedish definite-form exercise and masks its answer in both Danish clues", () => {
  const word = publishedWords("sv").find((entry) => entry.entryId === "practice.sv.definite");
  if (!word) throw new Error("Missing practice.sv.definite");
  expect(word.word).toBe("HUNDEN");
  expect(gameplayWordLevel(word, "sv")).toBe("medium");

  const clues = getHintInLanguage(word, "sv", "da");
  expect(clues.translationAvailable).toBe(true);
  expect(clues.hint).toContain("En hund. Den där ___.");
  expect(clues.vagueHint).toContain("På svensk sættes bestemthedsendelsen på navneordet.");
  expect(clues.vagueHint).toContain("Vi har en hund. Nu kommer ___ som vi nyss pratade om. (hund)");
  expect(clues.hint + clues.vagueHint).not.toMatch(/\bhunden\b/i);
});

it("keeps the Bokmål verb PLANTE with an independent French clue about planting", () => {
  const word = publishedWords("nb").find((entry) => entry.entryId === "sync.nb.49.064");
  if (!word) throw new Error("Missing sync.nb.49.064");
  expect(word.word).toBe("PLANTE");
  expect(gameplayWordLevel(word, "nb")).toBe("easy");

  const clues = getHintInLanguage(word, "nb", "fr");
  expect(clues.translationAvailable).toBe(true);
  expect(clues.hint).toBe("Mettre des graines ou un jeune arbre en terre pour les faire pousser.");
  expect(clues.vagueHint).toBe("Un jeune arbre.");
  expect(clues.hint + clues.vagueHint).not.toMatch(/\bplante\b/i);
});
