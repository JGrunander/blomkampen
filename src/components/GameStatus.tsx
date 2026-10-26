import {gameText} from '@/content/gameLocale';
import { speakText, cancelSpeech } from "@/utils/speechHelper";
import { useEffect } from "react";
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
  speechLanguage?: import('@/content/validation').ContentLanguage;
  language?: import('@/content/validation').ContentLanguage;
}

const GameStatus = ({ gameWon, gameLost, word, onNewGame, language = "sv", speechLanguage = language }: GameStatusProps) => {
  const { playWinSound, playLoseSound, resetSoundState } = useGameSounds();

  useEffect(() => {
    if ((!gameWon && !gameLost) || !word.trim()) return;
    let active = true;
    // Let the final key sound finish, then pronounce the answer before feedback.
    const timer = window.setTimeout(() => {
      void speakText(word, speechLanguage, { rate: 0.8, pitch: 1, volume: 1 })
        .catch(() => undefined)
        .then((result) => {
          if (!active || result === "cancelled") return;
          if (gameWon) playWinSound();
          else playLoseSound();
        });
    }, 250);
    return () => {
      active = false;
      window.clearTimeout(timer);
      cancelSpeech();
      resetSoundState();
    };
  }, [gameWon, gameLost, word, speechLanguage, playWinSound, playLoseSound, resetSoundState]);

  const handleNewGame = () => {
    cancelSpeech();
    resetSoundState();
    onNewGame();
  };
  const messages = {
    won: language === "sv" ? [
      "🎉 BRA JOBBAT!",
      "⭐ BRA JOBBAT!",
      "🌟 BRA JOBBAT!",
      "🏆 BRA JOBBAT!",
    ] : language === "en" ? [
      "🎉 GREAT JOB!",
      "⭐ GREAT JOB!",
      "🌟 GREAT JOB!",
      "🏆 GREAT JOB!",
    ] : [
      "🎉 БРАВО!",
      "⭐ БРАВО!",
      "🌟 БРАВО!",
      "🏆 БРАВО!",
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
    if(language!=='sv'&&language!=='en'&&language!=='sr')return gameWon?'🎉 '+gameText(language,'','GREAT JOB!',''):'💪 '+gameText(language,'','Try again!','');
    if (gameWon) {
      return messages.won[Math.floor(Math.random() * messages.won.length)];
    }
    return messages.lost[Math.floor(Math.random() * messages.lost.length)];
  };

  const getWordLabel = () => {
    return gameText(language, "Ordet var: ", "The word was: ", "Реч је била: ");
  };

  const getPlayAgainText = () => {
    if (language === "sv") return "🎮 Spela igen!";
    if (language === "en") return "🎮 Play again!";
    return '🎮 '+gameText(language,'Spela igen!','Play again!','Играј поново!');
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
            </div>
            <Button
              variant="outline"
              onClick={() => { resetSoundState(); void speakText(word, speechLanguage, { rate: 0.8, pitch: 1, volume: 1 }); }}
              className="w-full min-h-14 h-auto gap-3 rounded-2xl border-2 border-sky-600 bg-sky-100 px-4 py-3 text-lg font-bold text-sky-950 shadow-sm hover:bg-sky-200 hover:text-sky-950 focus-visible:ring-sky-600 [&_svg]:size-7"
            >
              <Volume2 aria-hidden="true" className="shrink-0" strokeWidth={2.5} />
              <span className="whitespace-normal">{gameText(language, "Läs upp igen", "Listen", "Слушај")}</span>
            </Button>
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

