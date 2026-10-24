import { publishedWords } from "@/content/catalog";
export type Difficulty = "easy" | "hard";
export interface WordData { word: string; hint: string; vagueHint?: string; category: string; difficulty: Difficulty; }
export const swedishWords: WordData[] = publishedWords("sv");
