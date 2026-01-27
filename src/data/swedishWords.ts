export type Difficulty = "easy" | "hard";

export interface WordData {
  word: string;
  hint: string;
  vagueHint?: string;
  category: string;
  difficulty: Difficulty;
}

export const swedishWords: WordData[] = [];

export const getRandomWord = (difficulty: Difficulty): WordData => {
  const filteredWords = swedishWords.filter(w => w.difficulty === difficulty);
  if (filteredWords.length === 0) {
    return { word: "TOMT", hint: "Ordlistan är tom just nu", vagueHint: "Ordlistan är tom just nu", category: "⏳ Väntar", difficulty };
  }
  return filteredWords[Math.floor(Math.random() * filteredWords.length)];
};
