import { useEffect, useCallback } from "react";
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
  language?: "sv" | "en";
}

const GameStatus = ({ gameWon, gameLost, word, onNewGame }: GameStatusProps) => {
  const { playWinSound, playLoseSound, resetSoundState } = useGameSounds();

  useEffect(() => {
    if (gameWon) {
      playWinSound();
    } else if (gameLost) {
      playLoseSound();
    }
  }, [gameWon, gameLost, playWinSound, playLoseSound]);

  const handleNewGame = () => {
    resetSoundState();
    onNewGame();
  };
  const messages = {
    won: [
      "🎉 Hurra! Du vann!",
      "⭐ Fantastiskt jobbat!",
      "🌟 Du är en stjärna!",
      "🏆 Bra gissat!",
    ],
    lost: [
      "😊 Nästan rätt!",
      "💪 Försök igen!",
      "🌈 Du klarar det nästa gång!",
    ],
  };

  const getMessage = () => {
    if (gameWon) {
      return messages.won[Math.floor(Math.random() * messages.won.length)];
    }
    return messages.lost[Math.floor(Math.random() * messages.lost.length)];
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
            
            {gameLost && (
              <p className="text-muted-foreground mb-4">
                Ordet var: <span className="font-bold text-primary">{word}</span>
              </p>
            )}
            
            <Button
              onClick={handleNewGame}
              size="lg"
              className="mt-4 text-lg px-8 py-6 rounded-2xl font-bold btn-bounce bg-primary hover:bg-primary/90 text-primary-foreground shadow-button"
            >
              🎮 Spela igen!
            </Button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default GameStatus;
