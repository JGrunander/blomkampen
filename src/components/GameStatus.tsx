import { useSystemReducedMotion } from '@/hooks/useSystemReducedMotion';
import {gameText} from '@/content/gameLocale';
import { speakText, cancelSpeech } from "@/utils/speechHelper";
import { useEffect, useRef } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Volume2 } from "lucide-react";
import Confetti from "./Confetti";
import { useGameSounds } from "@/hooks/useGameSounds";

const letterLabels: Record<import('@/content/validation').ContentLanguage, string> = {
  sv: "Bokstaven var: ", en: "The letter was: ", sr: "Слово је било: ",
  de: "Der Buchstabe war: ", es: "La letra era: ", fr: "La lettre était : ",
  'zh-Hans': "字母是：", ja: "文字は：", ko: "글자는: ",
  fi: "Kirjain oli: ", nb: "Bokstaven var: ", da: "Bogstavet var: ",
};

interface GameStatusProps {
  gameWon: boolean;
  gameLost: boolean;
  word: string;
  /** The answer is a single letter, as in the hand alphabet, not a word. */
  isLetter?: boolean;
  onNewGame: () => void;
  speechLanguage?: import('@/content/validation').ContentLanguage | 'is';
  fullPage?: boolean;
  onReplayWord?: () => void;
  replayIssue?: string;
  language?: import('@/content/validation').ContentLanguage;
}

const GameStatus = ({ gameWon, gameLost, word, isLetter = false, onNewGame, language = "sv", speechLanguage = language, fullPage = false, onReplayWord, replayIssue }: GameStatusProps) => {
  const { playWinSound, playLoseSound, resetSoundState } = useGameSounds();
  const nextActionRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const reduceMotion = useSystemReducedMotion();

  useEffect(() => {
    if (onReplayWord || (!gameWon && !gameLost) || !word.trim()) return;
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
  }, [gameWon, gameLost, word, speechLanguage, onReplayWord, playWinSound, playLoseSound, resetSoundState]);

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
    if (isLetter) return letterLabels[language];
    return gameText(language, "Ordet var: ", "The word was: ", "Реч је била: ");
  };

  const newWordLabels: Record<NonNullable<GameStatusProps['language']>, string> = {
    sv: "Nästa", en: "New word", sr: "Нова реч",
    fr: "Nouveau mot", de: "Neues Wort", es: "Nueva palabra",
    'zh-Hans': "新词", ja: "新しい単語", ko: "새 단어",
    fi: "Seuraava sana", nb: "Nytt ord", da: "Nyt ord",
  };
  const actionButtonClass = "game-result-next !flex mx-auto gap-3 rounded-2xl border-2 px-4 py-2 text-lg lg:text-xl font-extrabold text-sky-950 shadow-sm transition-all hover:-translate-y-0.5 active:translate-y-0 motion-reduce:!transform-none motion-reduce:!transition-none focus-visible:ring-offset-2 [&_svg]:size-7";


  return (
    <Dialog.Root open={gameWon || gameLost}>
    <Dialog.Portal>
      {(gameWon || gameLost) && (
        <Dialog.Overlay asChild>
        <motion.div
          className={`fixed inset-0 flex items-center justify-center z-50 p-4 ${fullPage ? "bg-background" : "bg-foreground/20 backdrop-blur-sm"}`}
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={reduceMotion ? { duration: 0 } : undefined}
        >
          {gameWon && <Confetti />}
          
          <Dialog.Content asChild aria-modal="true" lang={language}
            onOpenAutoFocus={event => {
              previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
              event.preventDefault();
              nextActionRef.current?.focus();
            }}
            onCloseAutoFocus={event => {
              event.preventDefault();
              if (previousFocusRef.current?.isConnected) previousFocusRef.current.focus();
            }}
            onEscapeKeyDown={event => event.preventDefault()}
            onPointerDownOutside={event => event.preventDefault()}
          >
          <motion.div
            className="bg-card rounded-[2rem] p-6 sm:p-8 lg:p-10 shadow-card max-w-sm lg:max-w-[32rem] w-full max-h-[calc(100dvh-2rem)] overflow-y-auto text-center [@media(min-width:768px)_and_(min-height:500px)]:[zoom:1.2] [@media(min-width:768px)_and_(min-height:500px)]:max-h-[calc((100dvh-2rem)/1.2)]"
            initial={reduceMotion ? false : { scale: 0, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 10 }}
            transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 200, damping: 20 }}
          >
            <motion.div
              className="text-5xl sm:text-6xl lg:text-7xl mb-4 lg:mb-5"
              initial={false}
              animate={reduceMotion ? { scale: 1, rotate: 0 } : {
                scale: [1, 1.2, 1],
                rotate: gameWon ? [0, 10, -10, 0] : 0
              }}
              transition={{ 
                duration: reduceMotion ? 0 : 0.5,
                repeat: gameWon && !reduceMotion ? Infinity : 0,
                repeatDelay: 2 
              }}
            >
              {gameWon ? "🎊" : "🌸"}
            </motion.div>
            
            <Dialog.Title asChild><h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-foreground mb-3 lg:mb-4">
              {getMessage()}
            </h2></Dialog.Title>
            
            <Dialog.Description asChild><div className="flex flex-col items-center gap-2 lg:gap-3 mb-5 lg:mb-7">
              <p className="text-muted-foreground lg:text-lg">{getWordLabel()}</p>
              <p translate="no" lang={speechLanguage} className="max-w-full rounded-2xl bg-violet-100/80 px-5 py-2 lg:px-7 lg:py-3 text-2xl lg:text-3xl font-extrabold text-foreground [overflow-wrap:anywhere]">{word}</p>
            </div></Dialog.Description>
            <Button
              variant="outline"
              onClick={onReplayWord ?? (() => { resetSoundState(); void speakText(word, speechLanguage, { rate: 0.8, pitch: 1, volume: 1 }); })}
              className={`${actionButtonClass} border-sky-500 bg-sky-100 hover:bg-sky-200 hover:text-sky-950 focus-visible:ring-sky-600`}
            >
              <Volume2 aria-hidden="true" className="shrink-0" strokeWidth={3} />
              <span className="min-w-0">{gameText(language, "Läs upp igen", "Listen", "Слушај")}</span>
            </Button>
            {replayIssue && <p role="alert" className="mt-2 text-sm">{replayIssue}</p>}
            <Button
              ref={nextActionRef}
              onClick={handleNewGame}
              className={`${actionButtonClass} mt-3 border-[#efb51d] bg-gradient-to-b from-[#ffe47a] to-[#f9c632] !text-[#422454] hover:from-[#ffeb99] hover:to-[#f6bb22] focus-visible:ring-[#9c6508]`}
            >
              <span className="min-w-0">{newWordLabels[language]}</span>
              <svg aria-hidden="true" viewBox="0 0 42 28" className="!w-10 !h-7 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
                <path d="M2 9h5c4-3 7-7 12-7 3 0 5 1.5 5 4H20h17a3 3 0 0 1 0 6H21h6a2.6 2.6 0 0 1 0 5h-6 4a2.4 2.4 0 0 1 0 4.8h-4 2c0 3-2 4.2-6 4.2-4 0-7-2-10-3H2Z" />
              </svg>
            </Button>
          </motion.div>
          </Dialog.Content>
        </motion.div>
        </Dialog.Overlay>
      )}
    </Dialog.Portal>
    </Dialog.Root>
  );
};

export default GameStatus;

