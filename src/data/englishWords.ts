import { Difficulty, WordData } from "./swedishWords";

export const englishWords: WordData[] = [];

export const getRandomEnglishWord = (difficulty: Difficulty): WordData => {
  const filteredWords = englishWords.filter(w => w.difficulty === difficulty);
  if (filteredWords.length === 0) {
    return { word: "EMPTY", hint: "Word list is empty right now", category: "⏳ Waiting", difficulty };
  }
  return filteredWords[Math.floor(Math.random() * filteredWords.length)];
};
