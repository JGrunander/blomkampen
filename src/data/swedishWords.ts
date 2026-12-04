import { publishedWords } from "@/content/runtime";
export type Difficulty = "easy" | "hard";
export interface WordData { silhouetteId?: import("@/content/silhouettes").SilhouetteId; lyricPrompt?:string; lyricSongTitle?:string; clueLanguage?: import("@/content/validation").ContentLanguage; exerciseType?:string; requiredMediaId?:string; inputAlphabetId?:string; geoEntityId?:string; entryId?: string; categoryIds?: string[]; partOfSpeech?: string; learningGoals?: string[]; word: string; hint: string; vagueHint?: string; category: string; difficulty: Difficulty; }
export const swedishWords: WordData[] = publishedWords("sv");


