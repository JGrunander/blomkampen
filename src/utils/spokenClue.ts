import { thematicCategories } from "@/utils/wordClassHelper";

/** The clue as it is recorded: a gap is a pause, and signs that nobody says are left out. */
export const spokenClue = (hint: string): string => hint.normalize("NFC")
  .replace(/_{2,}/g, "…").replace(/\s*[·—]\s*/g, ", ").replace(/\s+/g, " ")
  .replace(/^[\s…]+/, "").replace(/\s*…[\s….,!?»”“)]*$/u, "").trim();

export interface SpokenPart { text: string; language: string }

/**
 * The recordings of a clue. The explanation is in the clue language, but an example
 * sentence to complete is in the language of the word, and is read by that voice:
 * "Många gånger.\nWe ___ visit the library."
 */
export function spokenClueParts(hint: string, clueLanguage: string, wordLanguage: string): SpokenPart[] {
  return hint.split("\n").flatMap((line, index) => {
    const own = index > 0 && /__/.test(line) ? wordLanguage : clueLanguage;
    return line.split(/«([^»]*)»/u).map((text, piece) => ({ text: spokenClue(text), language: piece % 2 ? wordLanguage : own }));
  }).filter(part => /[\p{L}\p{N}]/u.test(part.text));
}

/** The category as it is read before the clue, without its symbol. */
export const spokenCategory = (label: string): string => label.replace(/^[^\p{L}\p{N}]+/u, "").trim();

/** Category names that HintCard reads aloud. */
export const spokenCategories = (language: "sv" | "en"): string[] => thematicCategories.map(item => spokenCategory(item[language])).filter(Boolean);
