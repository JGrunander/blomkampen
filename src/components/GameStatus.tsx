import {gameText} from '@/content/gameLocale';
import { speakText, cancelSpeech } from "@/utils/speechHelper";
import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Volume2 } from "lucide-react";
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

  const newWordLabels: Record<string, string> = {
    sv: "Nytt ord", en: "New word", sr: "Нова реч",
    fr: "Nouveau mot", de: "Neues Wort", es: "Nueva palabra",
    zh: "新词", ja: "新しい単語", ko: "새 단어",
  };
  const actionButtonClass = "w-full h-14 min-h-14 gap-3 rounded-2xl border-2 px-4 py-2 text-lg font-bold text-sky-950 shadow-sm transition-all hover:-translate-y-0.5 active:translate-y-0 focus-visible:ring-offset-2 [&_svg]:size-7";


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
              className={`${actionButtonClass} border-sky-500 bg-sky-100 hover:bg-sky-200 hover:text-sky-950 focus-visible:ring-sky-600`}
            >
              <Volume2 aria-hidden="true" className="shrink-0" strokeWidth={2.5} />
              <span className="min-w-0">{gameText(language, "Läs upp igen", "Listen", "Слушај")}</span>
            </Button>
            <Button
              onClick={handleNewGame}
              className={`${actionButtonClass} mt-3 border-amber-400 bg-amber-400 shadow-[0_4px_12px_rgba(251,191,36,0.25)] hover:bg-amber-300 focus-visible:ring-amber-500`}
            >
              <span className="min-w-0">{newWordLabels[language] ?? newWordLabels.en}</span>
              <ArrowRight aria-hidden="true" className="shrink-0" strokeWidth={2.5} />
            </Button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default GameStatus;

