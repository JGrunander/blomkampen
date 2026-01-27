export type Difficulty = "easy" | "hard";

export const getRandomWord = (difficulty: Difficulty): WordData => {
  const filteredWords = swedishWords.filter(w => w.difficulty === difficulty);
  // Fallback om listan är tom
  if (filteredWords.length === 0) {
    return { word: "TOMT", hint: "Ordlistan är tom just nu", category: "⏳ Väntar", difficulty };
  }
  return filteredWords[Math.floor(Math.random() * filteredWords.length)];
};

export interface WordData {
  word: string;
  hint: string;
  category: string;
  difficulty: Difficulty;
}

// Ordlistan är tömd - ny lista kommer snart
export const swedishWords: WordData[] = [];
