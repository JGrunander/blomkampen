import './WordDisplay.css';
import {isWordSeparator} from '@/utils/letterInput';
import type { CSSProperties } from "react";
import { motion } from "framer-motion";
import { useSystemReducedMotion } from '@/hooks/useSystemReducedMotion';
import type { ContentLanguage } from '@/content/validation';
import { wordCharacterVisible, wordMaskDescription } from '@/utils/wordMaskDescription';

interface WordDisplayProps {
  word: string;
  keepTogether?: boolean;
  guessedLetters: Set<string>;
  revealedPositions?: ReadonlySet<number>;
  gameOver: boolean;
  language?: ContentLanguage;
  icelandicWord?: boolean;
}

const WordDisplay = ({ word, guessedLetters, revealedPositions, gameOver, keepTogether = false, language = 'sv', icelandicWord = false }: WordDisplayProps) => {
  const reduceMotion = useSystemReducedMotion();
  const description = wordMaskDescription(word, guessedLetters, gameOver, language, revealedPositions);
  return (
    <div data-short-answer={Array.from(word).length <= 5 || undefined} className={keepTogether ? "answer-fit-container" : "contents"} style={keepTogether ? {"--answer-length": Array.from(word.normalize("NFC")).length} as CSSProperties : undefined}>
    <div role={description ? 'img' : undefined} aria-label={description} lang={icelandicWord ? 'is' : language} className={`${keepTogether ? "answer-fit-letters " : ""}flex gap-1.5 sm:gap-2 md:gap-3 justify-center flex-wrap px-2 sm:px-4`}>
      {Array.from(word.normalize("NFC")).map((letter, index) => {
        const isNonLetter = isWordSeparator(letter);
        const isGuessed = revealedPositions?.has(index) || guessedLetters.has(letter);
        const showLetter = revealedPositions?.has(index) || wordCharacterVisible(letter, guessedLetters, gameOver);

        if (letter === " ") {
          return (
            <div key={index} className="w-3 sm:w-5 md:w-6" />
          );
        }

        return (
          <motion.div
            key={index}
            className={`w-7 h-9 sm:w-10 sm:h-12 md:w-12 md:h-14 lg:w-14 lg:h-16 flex items-center justify-center ${
              isNonLetter ? "" : `word-letter-well ${showLetter ? "word-letter-well--filled" : "word-letter-well--empty"} border-b-[3px] sm:border-b-4 border-amber-400`
            }`}
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduceMotion ? { duration: 0 } : { delay: index * 0.08 }}
          >
            <motion.span
              aria-hidden={showLetter ? undefined : true}
              className={`text-lg sm:text-2xl md:text-3xl lg:text-4xl font-bold ${
                showLetter
                  ? !isGuessed && !isNonLetter && gameOver ? "text-destructive" : "text-foreground"
                  : "text-[#946414]"
              }`}
              initial={reduceMotion ? false : showLetter ? { scale: 0 } : {}}
              animate={showLetter ? { scale: 1 } : {}}
              transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 15 }}
            >
              {showLetter ? letter : "?"}
            </motion.span>
          </motion.div>
        );
      })}
    </div>
    </div>
  );
};

export default WordDisplay;


