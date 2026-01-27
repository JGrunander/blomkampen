import { useEffect, useCallback, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Volume2 } from "lucide-react";
import Confetti from "./Confetti";
import { useGameSounds } from "@/hooks/useGameSounds";

interface GameStatusProps {
  gameWon: boolean;
  gameLost: boolean;
  word: string;
  onNewGame: () => void;
  language?: "sv" | "en" | "sr";
}

const GameStatus = ({ gameWon, gameLost, word, onNewGame, language = "sv" }: GameStatusProps) => {
  const { playWinSound, playLoseSound, resetSoundState } = useGameSounds();
  const [hasSpoken, setHasSpoken] = useState(false);

  const speakWord = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      
      // Chrome bug workaround: trigger getVoices first
      window.speechSynthesis.getVoices();
      
      const utterance = new SpeechSynthesisUtterance(word);
      utterance.lang = language === "sv" ? "sv-SE" : language === "en" ? "en-US" : "sr-RS";
      
      // Add natural variation to sound less mechanical
      utterance.rate = 0.7 + Math.random() * 0.15; // 0.7-0.85
      utterance.pitch = 1.0 + Math.random() * 0.2; // 1.0-1.2
      utterance.volume = 0.9 + Math.random() * 0.1; // 0.9-1.0
      
      // Small delay to ensure voices are loaded
      setTimeout(() => {
        window.speechSynthesis.speak(utterance);
      }, 50);
    }
  }, [word, language]);

  useEffect(() => {
    if (gameWon) {
      playWinSound();
    } else if (gameLost) {
      playLoseSound();
    }
  }, [gameWon, gameLost, playWinSound, playLoseSound]);

  // Auto-speak word after game ends (delay for sound effects first)
  useEffect(() => {
    if ((gameWon || gameLost) && !hasSpoken) {
      const delay = gameWon ? 1500 : 1000; // Longer delay for win (applause first)
      const timer = setTimeout(() => {
        speakWord();
        setHasSpoken(true);
      }, delay);
      return () => clearTimeout(timer);
    }
  }, [gameWon, gameLost, hasSpoken, speakWord]);

  // Reset spoken state when game resets
  useEffect(() => {
    if (!gameWon && !gameLost) {
      setHasSpoken(false);
    }
  }, [gameWon, gameLost]);

  const handleNewGame = () => {
    resetSoundState();
    onNewGame();
  };
  const messages = {
    won: language === "sv" ? [
      "🎉 Hurra! Du vann!",
      "⭐ Fantastiskt jobbat!",
      "🌟 Du är en stjärna!",
      "🏆 Bra gissat!",
    ] : language === "en" ? [
      "🎉 Hooray! You won!",
      "⭐ Fantastic job!",
      "🌟 You're a star!",
      "🏆 Great guessing!",
    ] : [
      "🎉 Ура! Победио си!",
      "⭐ Фантастично!",
      "🌟 Ти си звезда!",
      "🏆 Одлично погађање!",
    ],
    lost: language === "sv" ? [
      "😊 Nästan rätt!",
      "💪 Försök igen!",
      "🌈 Du klarar det nästa gång!",
    ] : language === "en" ? [
      "😊 Almost there!",
      "💪 Try again!",
      "🌈 You'll get it next time!",
    ] : [
      "😊 Скоро си успео!",
      "💪 Покушај поново!",
      "🌈 Успећеш следећи пут!",
    ],
  };

  const getMessage = () => {
    if (gameWon) {
      return messages.won[Math.floor(Math.random() * messages.won.length)];
    }
    return messages.lost[Math.floor(Math.random() * messages.lost.length)];
  };

  const getWordLabel = () => {
    if (gameLost) {
      return language === "sv" ? "Ordet var: " : language === "en" ? "The word was: " : "Реч је била: ";
    }
    return language === "sv" ? "Du gissade: " : language === "en" ? "You guessed: " : "Погодио си: ";
  };

  const getPlayAgainText = () => {
    if (language === "sv") return "🎮 Spela igen!";
    if (language === "en") return "🎮 Play again!";
    return "🎮 Играј поново!";
  };

  const getReadWordLabel = () => {
    if (language === "sv") return "Läs upp ordet";
    if (language === "en") return "Read the word";
    return "Прочитај реч";
  };

  return (
    <AnimatePresence>
      {(gameWon || gameLost) && (
        <motion.div
          className="fixed inset-0 bg-foreground/20 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {gameWon && <Confetti />}
          
          <motion.div
            className="bg-card rounded-3xl p-6 sm:p-8 shadow-card max-w-sm w-full text-center"
            initial={{ scale: 0, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 10 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
          >
            <motion.div
              className="text-5xl sm:text-6xl mb-4"
              animate={{ 
                scale: [1, 1.2, 1],
                rotate: gameWon ? [0, 10, -10, 0] : 0
              }}
              transition={{ 
                duration: 0.5, 
                repeat: gameWon ? Infinity : 0, 
                repeatDelay: 2 
              }}
            >
              {gameWon ? "🎊" : "🌸"}
            </motion.div>
            
            <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-2">
              {getMessage()}
            </h2>
            
            <div className="flex items-center justify-center gap-2 mb-4">
              <p className="text-muted-foreground">
                {getWordLabel()}
                <span className="font-bold text-primary">{word}</span>
              </p>
              <Button
                variant="ghost"
                size="icon"
                onClick={speakWord}
                className="h-8 w-8 rounded-full hover:bg-primary/10"
                aria-label={getReadWordLabel()}
              >
                <Volume2 className="h-5 w-5 text-primary" />
              </Button>
            </div>
            <Button
              onClick={handleNewGame}
              size="lg"
              className="mt-4 text-lg px-8 py-6 rounded-2xl font-bold btn-bounce bg-primary hover:bg-primary/90 text-primary-foreground shadow-button"
            >
              {getPlayAgainText()}
            </Button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default GameStatus;
