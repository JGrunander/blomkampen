import { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { getRandomWord, WordData, Difficulty } from "@/data/swedishWords";
import { getRandomEnglishWord } from "@/data/englishWords";
import FlowerDisplay, { FlowerType } from "./FlowerDisplay";
import FlowerSelector from "./FlowerSelector";
import WordDisplay from "./WordDisplay";
import Keyboard from "./Keyboard";
import GameStatus from "./GameStatus";
import HintCard from "./HintCard";
import DifficultySettings from "./DifficultySettings";
import LanguageSelector, { Language } from "./LanguageSelector";
import { RotateCcw } from "lucide-react";
import { Button } from "./ui/button";
import { transformHintData, HintDifficulty } from "@/utils/hintTransformer";

const DEFAULT_MAX_WRONG = 6;
const DEFAULT_FLOWER_SIZE = 1;
const DEFAULT_DIFFICULTY: Difficulty = "easy";
const DEFAULT_LANGUAGE: Language = "sv";
const SUPER_HARD_MAX_WRONG = 2; // 2 fel tillåtet = 2 blad

const getWord = (language: Language, difficulty: Difficulty): WordData => {
  return language === "sv" ? getRandomWord(difficulty) : getRandomEnglishWord(difficulty);
};

const HangmanGame = () => {
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [difficulty, setDifficulty] = useState<Difficulty>(DEFAULT_DIFFICULTY);
  const [currentWord, setCurrentWord] = useState<WordData>(() => getWord(DEFAULT_LANGUAGE, DEFAULT_DIFFICULTY));
  const [guessedLetters, setGuessedLetters] = useState<Set<string>>(new Set());
  const [wrongGuesses, setWrongGuesses] = useState(0);
  
  // Settings state - applied immediately
  const [flowerSize, setFlowerSize] = useState(DEFAULT_FLOWER_SIZE);
  const [maxWrongGuesses, setMaxWrongGuesses] = useState(DEFAULT_MAX_WRONG);
  const [isSuperHard, setIsSuperHard] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const [hintDifficulty, setHintDifficulty] = useState<HintDifficulty>("easy");
  const [flowerType, setFlowerType] = useState<FlowerType>("classic");

  const correctLetters = new Set(
    [...guessedLetters].filter((letter) => currentWord.word.includes(letter))
  );

  const gameWon = currentWord.word
    .split("")
    .every((letter) => guessedLetters.has(letter));
  const gameLost = wrongGuesses >= maxWrongGuesses;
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
    setCurrentWord(getWord(language, difficulty));
    setGuessedLetters(new Set());
    setWrongGuesses(0);
  }, [language, difficulty]);
  
  // Reset game when maxWrongGuesses changes to avoid invalid state
  const handleMaxWrongChange = useCallback((newMax: number) => {
    setMaxWrongGuesses(newMax);
    setIsSuperHard(false); // Disable super hard when manually changing
    // Reset the game so the new settings make sense
    setCurrentWord(getWord(language, difficulty));
    setGuessedLetters(new Set());
    setWrongGuesses(0);
  }, [language, difficulty]);

  // Toggle super hard mode
  const handleSuperHardToggle = useCallback(() => {
    const newSuperHard = !isSuperHard;
    setIsSuperHard(newSuperHard);
    setMaxWrongGuesses(newSuperHard ? SUPER_HARD_MAX_WRONG : DEFAULT_MAX_WRONG);
    setDifficulty("hard"); // Super hard always uses hard words
    setCurrentWord(getWord(language, "hard"));
    setGuessedLetters(new Set());
    setWrongGuesses(0);
  }, [isSuperHard, language]);

  // Reset game when difficulty changes
  const handleDifficultyChange = useCallback((newDifficulty: Difficulty) => {
    setDifficulty(newDifficulty);
    setIsSuperHard(false); // Disable super hard when changing difficulty
    setCurrentWord(getWord(language, newDifficulty));
    setGuessedLetters(new Set());
    setWrongGuesses(0);
  }, [language]);

  // Reset game when language changes
  const handleLanguageChange = useCallback((newLanguage: Language) => {
    setLanguage(newLanguage);
    setCurrentWord(getWord(newLanguage, difficulty));
    setGuessedLetters(new Set());
    setWrongGuesses(0);
  }, [difficulty]);

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toUpperCase();
      const validLetters = language === "sv" 
        ? "ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ" 
        : "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
      if (validLetters.includes(key)) {
        handleGuess(key);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleGuess, language]);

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

      {/* Action Buttons */}
      <motion.div
        className="mb-2 flex gap-3"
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
        <DifficultySettings
          difficulty={difficulty}
          maxWrongGuesses={maxWrongGuesses}
          onDifficultyChange={handleDifficultyChange}
          onMaxWrongGuessesChange={handleMaxWrongChange}
          onSuperHardToggle={handleSuperHardToggle}
          isSuperHard={isSuperHard}
          showHint={showHint}
          onShowHintChange={setShowHint}
          hintDifficulty={hintDifficulty}
          onHintDifficultyChange={setHintDifficulty}
        />
        <FlowerSelector
          flowerType={flowerType}
          onFlowerTypeChange={setFlowerType}
          flowerSize={flowerSize}
          onFlowerSizeChange={setFlowerSize}
        />
      </motion.div>

      {/* Language selector + Hint */}
      <div className="mb-4 flex items-center gap-3">
        <LanguageSelector
          language={language}
          onLanguageChange={handleLanguageChange}
        />
        {showHint && (
          (() => {
            const transformed = transformHintData(
              currentWord.hint,
              currentWord.category,
              currentWord.word,
              hintDifficulty,
              language
            );
            return (
              <HintCard 
                hint={transformed.hint} 
                category={transformed.category} 
                language={language} 
              />
            );
          })()
        )}
      </div>

      {/* Game Area */}
      <div className="flex flex-col items-center gap-6 w-full max-w-4xl">
        {/* Game Content */}
        <div className="flex flex-col items-center justify-center gap-4 sm:gap-6 w-full">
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
              {language === "sv" ? "Fel gissningar:" : "Wrong guesses:"}
            </span>
            <div className="flex gap-1 flex-wrap justify-center">
              {Array.from({ length: maxWrongGuesses }).map((_, i) => (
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
            language={language}
          />
        </div>

        {/* Flower Display - under keyboard */}
        <motion.div
          className="flex-shrink-0"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <FlowerDisplay
            wrongGuesses={wrongGuesses}
            maxWrong={maxWrongGuesses}
            gameWon={gameWon}
            scale={flowerSize}
            flowerType={flowerType}
          />
        </motion.div>
      </div>

      {/* Game Status Modal */}
      <GameStatus
        gameWon={gameWon}
        gameLost={gameLost}
        word={currentWord.word}
        onNewGame={startNewGame}
        language={language}
      />
    </div>
  );
};

export default HangmanGame;
