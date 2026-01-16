import { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { getRandomWord, WordData } from "@/data/swedishWords";
import FlowerDisplay from "./FlowerDisplay";
import WordDisplay from "./WordDisplay";
import Keyboard from "./Keyboard";
import GameStatus from "./GameStatus";
import HintCard from "./HintCard";
import { RotateCcw } from "lucide-react";
import { Button } from "./ui/button";

const MAX_WRONG_GUESSES = 6;

const HangmanGame = () => {
  const [currentWord, setCurrentWord] = useState<WordData>(getRandomWord);
  const [guessedLetters, setGuessedLetters] = useState<Set<string>>(new Set());
  const [wrongGuesses, setWrongGuesses] = useState(0);

  const correctLetters = new Set(
    [...guessedLetters].filter((letter) => currentWord.word.includes(letter))
  );

  const gameWon = currentWord.word
    .split("")
    .every((letter) => guessedLetters.has(letter));
  const gameLost = wrongGuesses >= MAX_WRONG_GUESSES;
  const gameOver = gameWon || gameLost;

  const handleGuess = useCallback(
    (letter: string) => {
      if (gameOver || guessedLetters.has(letter)) return;

      setGuessedLetters((prev) => new Set([...prev, letter]));

      if (!currentWord.word.includes(letter)) {
        setWrongGuesses((prev) => prev + 1);
      }
    },
    [gameOver, guessedLetters, currentWord.word]
  );

  const startNewGame = useCallback(() => {
    setCurrentWord(getRandomWord());
    setGuessedLetters(new Set());
    setWrongGuesses(0);
  }, []);

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toUpperCase();
      const validLetters = "ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ";
      if (validLetters.includes(key)) {
        handleGuess(key);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleGuess]);

  return (
    <div className="min-h-screen flex flex-col items-center py-4 sm:py-8 px-2">
      {/* Header */}
      <motion.div
        className="text-center mb-4 sm:mb-6"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-foreground mb-2">
          🌸 Blomster-Gissa
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base">
          Gissa bokstäverna och rädda blomman!
        </p>
      </motion.div>

      {/* New Game Button */}
      <motion.div
        className="mb-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <Button
          variant="outline"
          size="sm"
          onClick={startNewGame}
          className="rounded-xl border-2 border-primary/30 hover:border-primary hover:bg-primary/10 btn-bounce"
        >
          <RotateCcw className="w-4 h-4 mr-2" />
          Nytt ord
        </Button>
      </motion.div>

      {/* Game Area */}
      <div className="flex flex-col lg:flex-row items-center gap-6 lg:gap-12 w-full max-w-4xl">
        {/* Flower Display */}
        <motion.div
          className="flex-shrink-0"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <FlowerDisplay
            wrongGuesses={wrongGuesses}
            maxWrong={MAX_WRONG_GUESSES}
            gameWon={gameWon}
          />
        </motion.div>

        {/* Game Content */}
        <div className="flex flex-col items-center gap-4 sm:gap-6 flex-1">
          {/* Hint */}
          <HintCard hint={currentWord.hint} category={currentWord.category} />

          {/* Word Display */}
          <WordDisplay
            word={currentWord.word}
            guessedLetters={guessedLetters}
            gameOver={gameOver}
          />

          {/* Wrong guesses counter */}
          <motion.div
            className="flex items-center gap-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <span className="text-muted-foreground text-sm sm:text-base">
              Fel gissningar:
            </span>
            <div className="flex gap-1">
              {Array.from({ length: MAX_WRONG_GUESSES }).map((_, i) => (
                <motion.div
                  key={i}
                  className={`w-3 h-3 rounded-full ${
                    i < wrongGuesses ? "bg-destructive" : "bg-muted"
                  }`}
                  animate={i === wrongGuesses - 1 ? { scale: [1, 1.5, 1] } : {}}
                  transition={{ duration: 0.3 }}
                />
              ))}
            </div>
          </motion.div>

          {/* Keyboard */}
          <Keyboard
            guessedLetters={guessedLetters}
            correctLetters={correctLetters}
            onGuess={handleGuess}
            disabled={gameOver}
          />
        </div>
      </div>

      {/* Game Status Modal */}
      <GameStatus
        gameWon={gameWon}
        gameLost={gameLost}
        word={currentWord.word}
        onNewGame={startNewGame}
      />
    </div>
  );
};

export default HangmanGame;
