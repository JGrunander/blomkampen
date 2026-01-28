import { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { getRandomWord, WordData, Difficulty } from "@/data/swedishWords";
import { getRandomEnglishWord } from "@/data/englishWords";
import { getRandomSerbianWord } from "@/data/serbianWords";
import FlowerDisplay, { FlowerType, PotType } from "./FlowerDisplay";
import WordDisplay from "./WordDisplay";
import Keyboard from "./Keyboard";
import GameStatus from "./GameStatus";
import HintCard from "./HintCard";
import HintOffer from "./HintOffer";
import DifficultySettings from "./DifficultySettings";
import LanguageSelector, { Language } from "./LanguageSelector";
import { transformHintData, HintDifficulty } from "@/utils/hintTransformer";
const DEFAULT_MAX_WRONG = 6;
const DEFAULT_DIFFICULTY: Difficulty = "easy";
const DEFAULT_LANGUAGE: Language = "sv";
const SUPER_HARD_MAX_WRONG = 2; // 2 fel tillåtet = 2 blad

const getWord = (language: Language, difficulty: Difficulty, lastWord?: string): WordData => {
  let word: WordData;
  let attempts = 0;
  const maxAttempts = 10;
  
  do {
    if (language === "sv") word = getRandomWord(difficulty);
    else if (language === "en") word = getRandomEnglishWord(difficulty);
    else word = getRandomSerbianWord(difficulty);
    attempts++;
  } while (word.word === lastWord && attempts < maxAttempts);
  
  return word;
};

const getValidLetters = (language: Language): string => {
  if (language === "sv") return "ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ";
  if (language === "en") return "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  return "АБВГДЂЕЖЗИЈКЛЉМНЊОПРСТЋУФХЦЧЏШ";
};

const HangmanGame = () => {
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [difficulty, setDifficulty] = useState<Difficulty>(DEFAULT_DIFFICULTY);
  const [currentWord, setCurrentWord] = useState<WordData>(() => getWord(DEFAULT_LANGUAGE, DEFAULT_DIFFICULTY));
  const [guessedLetters, setGuessedLetters] = useState<Set<string>>(new Set());
  const [wrongGuesses, setWrongGuesses] = useState(0);

  // Settings state - applied immediately
  const [maxWrongGuesses, setMaxWrongGuesses] = useState(DEFAULT_MAX_WRONG);
  const [isSuperHard, setIsSuperHard] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const [hintDifficulty, setHintDifficulty] = useState<HintDifficulty>("easy");
  const [flowerType, setFlowerType] = useState<FlowerType>("classic");
  const [potType, setPotType] = useState<PotType>("terracotta");
  
  // Zoom/scale control for the entire game view
  const [viewScale, setViewScale] = useState(100);
  
  // Hint offer state
  const [showHintOffer, setShowHintOffer] = useState(false);
  const [hintOfferShown, setHintOfferShown] = useState(false);
  
  // Store original settings before help offer changes them
  const [originalShowHint, setOriginalShowHint] = useState<boolean | null>(null);
  const [originalHintDifficulty, setOriginalHintDifficulty] = useState<HintDifficulty | null>(null);
  
  const correctLetters = new Set([...guessedLetters].filter(letter => currentWord.word.includes(letter)));
  const gameWon = currentWord.word.split("").every(letter => guessedLetters.has(letter));
  const gameLost = wrongGuesses >= maxWrongGuesses;
  const gameOver = gameWon || gameLost;
  const handleGuess = useCallback((letter: string) => {
    if (gameOver || guessedLetters.has(letter)) return;
    setGuessedLetters(prev => new Set([...prev, letter]));
    if (!currentWord.word.includes(letter)) {
      setWrongGuesses(prev => prev + 1);
    }
  }, [gameOver, guessedLetters, currentWord.word]);
  const startNewGame = useCallback(() => {
    // Restore original settings if they were changed by help offer
    if (originalShowHint !== null) {
      setShowHint(originalShowHint);
      setOriginalShowHint(null);
    }
    if (originalHintDifficulty !== null) {
      setHintDifficulty(originalHintDifficulty);
      setOriginalHintDifficulty(null);
    }
    
    setCurrentWord(prev => getWord(language, difficulty, prev.word));
    setGuessedLetters(new Set());
    setWrongGuesses(0);
    setHintOfferShown(false);
    setShowHintOffer(false);
  }, [language, difficulty, originalShowHint, originalHintDifficulty]);
  
  // Check if we should show hint offer (when 2 guesses remaining)
  const remainingGuesses = maxWrongGuesses - wrongGuesses;
  const shouldOfferHelp = remainingGuesses === 2 && !hintOfferShown && !gameOver;
  
  // Determine what type of help to offer based on current settings
  const getHintOfferType = (): "showHint" | "easyHint" | "revealLetter" => {
    if (!showHint) return "showHint";
    if (hintDifficulty === "hard") return "easyHint";
    return "revealLetter"; // Easy mode - offer to reveal a letter
  };
  const hintOfferType = getHintOfferType();
  
  // Always show offer at 2 remaining guesses (all modes get some help option)
  const shouldShowOffer = shouldOfferHelp;

  // Trigger hint offer when conditions are met
  useEffect(() => {
    if (shouldShowOffer && !showHintOffer) {
      setShowHintOffer(true);
    }
  }, [shouldShowOffer, showHintOffer]);

  const handleHintOfferAccept = useCallback(() => {
    if (!showHint) {
      // No hints mode -> show easy hints (save original)
      if (originalShowHint === null) {
        setOriginalShowHint(showHint);
        setOriginalHintDifficulty(hintDifficulty);
      }
      setShowHint(true);
      setHintDifficulty("easy");
    } else if (hintDifficulty === "hard") {
      // Vague hints mode -> switch to easy hints (save original)
      if (originalHintDifficulty === null) {
        setOriginalHintDifficulty(hintDifficulty);
      }
      setHintDifficulty("easy");
    } else {
      // Easy hints mode -> reveal a random unguessed letter
      const unguessedLetters = currentWord.word
        .split("")
        .filter(letter => !guessedLetters.has(letter));
      
      if (unguessedLetters.length > 0) {
        const randomLetter = unguessedLetters[Math.floor(Math.random() * unguessedLetters.length)];
        setGuessedLetters(prev => new Set([...prev, randomLetter]));
      }
    }
    setShowHintOffer(false);
    setHintOfferShown(true);
  }, [showHint, hintDifficulty, currentWord.word, guessedLetters, originalShowHint, originalHintDifficulty]);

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
      const validLetters = getValidLetters(language);
      if (validLetters.includes(key)) {
        handleGuess(key);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleGuess, language]);
  // Keyboard control states (lifted up from Keyboard component)
  const [keyboardLetterSize, setKeyboardLetterSize] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [keyboardRowCount, setKeyboardRowCount] = useState<3 | 4 | 5 | 6>(3);
  
  // Unified control mode
  type ControlMode = "page" | "letters" | "rows";
  const [controlMode, setControlMode] = useState<ControlMode>("page");
  
  const getControlValue = () => {
    if (controlMode === "page") return viewScale;
    if (controlMode === "letters") return keyboardLetterSize * 20 + 30; // Map 1-5 to 50-130
    return keyboardRowCount * 25; // Map 3-6 to 75-150
  };
  
  const handleControlChange = (value: number) => {
    if (controlMode === "page") {
      setViewScale(value);
    } else if (controlMode === "letters") {
      const mapped = Math.round((value - 30) / 20) as 1 | 2 | 3 | 4 | 5;
      setKeyboardLetterSize(Math.max(1, Math.min(5, mapped)) as 1 | 2 | 3 | 4 | 5);
    } else {
      const mapped = Math.round(value / 25) as 3 | 4 | 5 | 6;
      setKeyboardRowCount(Math.max(3, Math.min(6, mapped)) as 3 | 4 | 5 | 6);
    }
  };
  
  const getSliderConfig = () => {
    if (controlMode === "page") return { min: 50, max: 150, step: 5 };
    if (controlMode === "letters") return { min: 50, max: 130, step: 20 };
    return { min: 75, max: 150, step: 25 };
  };
  
  const getDisplayValue = () => {
    if (controlMode === "page") return `${viewScale}%`;
    if (controlMode === "letters") return `${keyboardLetterSize}x`;
    return `${keyboardRowCount}`;
  };
  
  const sliderConfig = getSliderConfig();

  return (
    <div className="min-h-screen flex items-start justify-center relative overflow-hidden">
      {/* Unified vertical control on the right side */}
      <div className="fixed right-2 sm:right-4 top-1/2 -translate-y-1/2 z-[100] flex flex-col items-center gap-2 bg-white/90 dark:bg-card/90 backdrop-blur-sm rounded-2xl p-2 sm:p-3 shadow-card border border-border">
        {/* Mode selector buttons */}
        <div className="flex flex-col gap-1 mb-1">
          <button
            onClick={() => setControlMode("page")}
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full text-[9px] sm:text-[10px] font-bold transition-all flex flex-col items-center justify-center leading-tight ${
              controlMode === "page" 
                ? "bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shadow-md ring-2 ring-primary/30" 
                : "bg-muted/40 text-muted-foreground hover:bg-muted/60"
            }`}
            title={language === "sv" ? "Zooma hela sidan" : language === "en" ? "Page zoom" : "Зум странице"}
          >
            <span className="text-sm leading-none">🔍</span>
            <span className="text-[7px] sm:text-[8px]">Sida</span>
          </button>
          <button
            onClick={() => setControlMode("rows")}
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full text-[9px] sm:text-[10px] font-bold transition-all flex flex-col items-center justify-center leading-tight ${
              controlMode === "rows" 
                ? "bg-gradient-to-br from-accent to-accent/80 text-accent-foreground shadow-md ring-2 ring-accent/30" 
                : "bg-muted/40 text-muted-foreground hover:bg-muted/60"
            }`}
            title={language === "sv" ? "Antal rader på tangentbordet" : language === "en" ? "Keyboard rows" : "Број редова"}
          >
            <span className="text-[9px] sm:text-[10px] leading-none">ABC</span>
            <span className="text-[7px] sm:text-[8px]">Rader</span>
          </button>
          <button
            onClick={() => setControlMode("letters")}
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full text-[9px] sm:text-[10px] font-bold transition-all flex flex-col items-center justify-center leading-tight ${
              controlMode === "letters" 
                ? "bg-gradient-to-br from-secondary to-secondary/80 text-secondary-foreground shadow-md ring-2 ring-secondary/30" 
                : "bg-muted/40 text-muted-foreground hover:bg-muted/60"
            }`}
            title={language === "sv" ? "Bokstavsstorlek" : language === "en" ? "Letter size" : "Величина слова"}
          >
            <span className="text-[9px] sm:text-[10px] leading-none">≡</span>
            <span className="text-[7px] sm:text-[8px]">Storlek</span>
          </button>
        </div>
        
        {/* Slider */}
        <input
          type="range"
          min={sliderConfig.min}
          max={sliderConfig.max}
          step={sliderConfig.step}
          value={getControlValue()}
          onChange={(e) => handleControlChange(Number(e.target.value))}
          className="h-28 sm:h-40 w-3 sm:w-4 appearance-none cursor-pointer rounded-full bg-gradient-to-b from-primary/30 to-accent/30"
          style={{
            writingMode: 'vertical-lr',
            direction: 'rtl',
          }}
        />
        
        {/* Value display */}
        <span className="text-[10px] sm:text-xs font-bold text-foreground bg-white/80 px-1.5 py-0.5 rounded-full">
          {getDisplayValue()}
        </span>
      </div>

      {/* Main content with scale transform */}
      <div 
        className="flex flex-col items-center py-2 sm:py-3 md:py-4 px-2 sm:px-4 w-full transition-transform duration-200 ease-out origin-top"
        style={{ transform: `scale(${viewScale / 100})` }}
      >
        {/* Header - compact on all screens */}
        <motion.div className="text-center mb-1 sm:mb-2 md:mb-3" initial={{
          opacity: 0,
          y: -20
        }} animate={{
          opacity: 1,
          y: 0
        }}>
          <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-extrabold text-foreground mb-0.5 sm:mb-1">🌸BLOMKAMPEN🌸</h1>
          <p className="text-muted-foreground text-[10px] sm:text-xs md:text-sm font-semibold text-center italic">
            Gissa bokstäverna och rädda blomman!
          </p>
        </motion.div>

        {/* Action Buttons - smaller on mobile */}
        <motion.div className="relative z-50 pointer-events-auto mb-1 sm:mb-2 flex flex-wrap justify-center gap-1.5 sm:gap-3" initial={{
          opacity: 0
        }} animate={{
          opacity: 1
        }} transition={{
          delay: 0.2
        }}>
          <LanguageSelector language={language} onLanguageChange={handleLanguageChange} />
          <DifficultySettings difficulty={difficulty} maxWrongGuesses={maxWrongGuesses} onDifficultyChange={handleDifficultyChange} onMaxWrongGuessesChange={handleMaxWrongChange} onSuperHardToggle={handleSuperHardToggle} isSuperHard={isSuperHard} showHint={showHint} onShowHintChange={setShowHint} hintDifficulty={hintDifficulty} onHintDifficultyChange={setHintDifficulty} />
        </motion.div>

        {/* Hint + Flower with selector - compact layout */}
        <div className="mb-1 sm:mb-2 flex flex-col items-center gap-0 sm:gap-1 w-full max-w-4xl justify-center">
          {/* Hint card with optional help offer - centered */}
          <div className="relative z-50 pointer-events-auto flex items-center gap-2 sm:gap-3 scale-95 sm:scale-105">
            {(() => {
              const transformed = showHint 
                ? transformHintData(currentWord.hint, currentWord.category, currentWord.word, hintDifficulty, language, currentWord.vagueHint)
                : null;
              return (
                <HintCard 
                  hint={transformed?.hint} 
                  category={transformed?.category} 
                  language={language} 
                  onNewGame={startNewGame}
                  showHint={showHint}
                />
              );
            })()}
            
            {/* Inline hint offer */}
            <HintOffer
              show={showHintOffer}
              type={hintOfferType}
              language={language}
              onAccept={handleHintOfferAccept}
            />
          </div>
          {/* Flower Display - clickable to change flower type, moved down with mt-4 */}
          <div className="relative z-10 flex items-center justify-center -my-24 sm:-my-20 md:-my-18">
            <div className="relative flex-shrink-0 pointer-events-auto mt-4">
              <motion.div
                className="scale-[0.4] sm:scale-[0.5] md:scale-[0.6]"
                style={{ transformOrigin: "center" }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                <FlowerDisplay
                  wrongGuesses={wrongGuesses}
                  maxWrong={maxWrongGuesses}
                  gameWon={gameWon}
                  scale={1}
                  flowerType={flowerType}
                  potType={potType}
                  onFlowerTypeChange={setFlowerType}
                  onPotTypeChange={setPotType}
                />
              </motion.div>
            </div>
          </div>
        </div>

        {/* Game Area */}
        <div className="flex flex-col items-center gap-2 sm:gap-3 md:gap-4 w-full max-w-4xl">
          {/* Game Content */}
          <div className="flex flex-col items-center justify-center gap-2 sm:gap-4 md:gap-6 w-full mt-8 sm:mt-10">
            {/* Word Display + Wrong guesses counter */}
            <div className="flex items-center gap-2 sm:gap-4">
              <WordDisplay word={currentWord.word} guessedLetters={guessedLetters} gameOver={gameOver} />
              
              {/* Wrong guesses counter */}
              <motion.div 
                className="flex flex-col items-center gap-0.5 sm:gap-1 translate-y-1 sm:translate-y-2 -translate-x-2 sm:-translate-x-6" 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <span className="text-[9px] sm:text-[10px] md:text-xs font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full bg-gradient-to-r from-red-500 to-red-600 text-white shadow-md shadow-red-200/50">
                  {language === "sv" ? "Fel" : language === "en" ? "Wrong" : "Грешке"}
                </span>
                <div className="flex flex-col gap-1 sm:gap-1.5 items-center">
                  {(() => {
                    // Split dots evenly into rows
                    const dotsPerRow = Math.ceil(maxWrongGuesses / 2);
                    const firstRowCount = dotsPerRow;
                    const secondRowCount = maxWrongGuesses - dotsPerRow;
                    
                    return (
                      <>
                        {/* First row */}
                        <div className="flex gap-1 sm:gap-1.5">
                          {Array.from({ length: firstRowCount }).map((_, i) => (
                            <motion.div 
                              key={i} 
                              className={`w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full transition-all duration-300 ${
                                i < wrongGuesses 
                                  ? "bg-gradient-to-br from-red-600 to-red-700 shadow-md shadow-red-400/50" 
                                  : "bg-white border-2 border-red-300 shadow-sm"
                              }`} 
                              animate={i === wrongGuesses - 1 ? { scale: [1, 1.4, 1] } : {}} 
                              transition={{ duration: 0.3 }} 
                            />
                          ))}
                        </div>
                        {/* Second row */}
                        {secondRowCount > 0 && (
                          <div className="flex gap-1 sm:gap-1.5">
                            {Array.from({ length: secondRowCount }).map((_, i) => {
                              const dotIndex = firstRowCount + i;
                              return (
                                <motion.div 
                                  key={dotIndex} 
                                  className={`w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full transition-all duration-300 ${
                                    dotIndex < wrongGuesses 
                                      ? "bg-gradient-to-br from-red-600 to-red-700 shadow-md shadow-red-400/50" 
                                      : "bg-white border-2 border-red-300 shadow-sm"
                                  }`} 
                                  animate={dotIndex === wrongGuesses - 1 ? { scale: [1, 1.4, 1] } : {}} 
                                  transition={{ duration: 0.3 }} 
                                />
                              );
                            })}
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              </motion.div>
            </div>

            {/* Keyboard */}
            <Keyboard 
              guessedLetters={guessedLetters} 
              correctLetters={correctLetters} 
              onGuess={handleGuess} 
              disabled={gameOver} 
              language={language}
              letterSize={keyboardLetterSize}
              rowCount={keyboardRowCount}
              onRowCountChange={setKeyboardRowCount}
            />
          </div>
        </div>

        {/* Game Status Modal */}
        <GameStatus gameWon={gameWon} gameLost={gameLost} word={currentWord.word} onNewGame={startNewGame} language={language} />
      </div>
    </div>
  );
};
export default HangmanGame;