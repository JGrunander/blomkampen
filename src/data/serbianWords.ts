import { Difficulty, WordData } from "./swedishWords";

export const serbianWords: WordData[] = [];

export const getRandomSerbianWord = (difficulty: Difficulty): WordData => {
  const filteredWords = serbianWords.filter(w => w.difficulty === difficulty);
  if (filteredWords.length === 0) {
    return { word: "ПРАЗНО", hint: "Листа речи је тренутно празна", category: "⏳ Чекање", difficulty };
  }
  return filteredWords[Math.floor(Math.random() * filteredWords.length)];
};
