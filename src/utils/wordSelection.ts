import type { Difficulty, WordData } from "@/data/swedishWords";
import { matchesFilter, type WordFilter } from "./wordClassHelper";

export function eligibleWords(words: WordData[], difficulty: Difficulty, filter: WordFilter = { type: "all" }) {
  return words.filter(word => word.difficulty === difficulty && matchesFilter(word.category, filter));
}