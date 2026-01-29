// Helper to get hints in a different language for the same word
import { swedishWords, WordData } from "@/data/swedishWords";
import { englishWords } from "@/data/englishWords";
import { serbianWords } from "@/data/serbianWords";

export type HintLanguage = "sv" | "en" | "sr";

/**
 * Find the corresponding hint in the target language
 * Since all word lists are synchronized with the same order,
 * we find the word index in its source language and get the hint from the target language
 */
export const getHintInLanguage = (
  currentWord: WordData,
  sourceLanguage: HintLanguage,
  targetLanguage: HintLanguage
): { hint: string; vagueHint?: string; category: string } => {
  // If same language, just return the original
  if (sourceLanguage === targetLanguage) {
    return {
      hint: currentWord.hint,
      vagueHint: currentWord.vagueHint,
      category: currentWord.category,
    };
  }

  // Get source and target word lists
  const getWordList = (lang: HintLanguage): WordData[] => {
    switch (lang) {
      case "sv": return swedishWords;
      case "en": return englishWords;
      case "sr": return serbianWords;
    }
  };

  const sourceList = getWordList(sourceLanguage);
  const targetList = getWordList(targetLanguage);

  // Find the index of the current word in the source list
  const wordIndex = sourceList.findIndex(w => w.word === currentWord.word);

  // If found and exists in target, return translated hint
  if (wordIndex !== -1 && wordIndex < targetList.length) {
    const targetWord = targetList[wordIndex];
    return {
      hint: targetWord.hint,
      vagueHint: targetWord.vagueHint,
      category: targetWord.category,
    };
  }

  // Fallback to original if not found
  return {
    hint: currentWord.hint,
    vagueHint: currentWord.vagueHint,
    category: currentWord.category,
  };
};
