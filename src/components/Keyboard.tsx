import { useState } from "react";
import { motion } from "framer-motion";
import { Language } from "./LanguageSelector";

export type KeyboardLayout = "alphabetical" | "qwerty";

interface KeyboardProps {
  guessedLetters: Set<string>;
  correctLetters: Set<string>;
  onGuess: (letter: string) => void;
  disabled: boolean;
  language: Language;
}

const Keyboard = ({ guessedLetters, correctLetters, onGuess, disabled, language }: KeyboardProps) => {
  const [layout, setLayout] = useState<KeyboardLayout>("alphabetical");

  // Alphabetical layout - 3 rows
  const swedishAlphaRow1 = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
  const swedishAlphaRow2 = ["K", "L", "M", "N", "O", "P", "Q", "R", "S", "T"];
  const swedishAlphaRow3 = ["U", "V", "W", "X", "Y", "Z", "Å", "Ä", "Ö"];
  
  const englishAlphaRow1 = ["A", "B", "C", "D", "E", "F", "G", "H", "I"];
  const englishAlphaRow2 = ["J", "K", "L", "M", "N", "O", "P", "Q", "R"];
  const englishAlphaRow3 = ["S", "T", "U", "V", "W", "X", "Y", "Z"];

  // QWERTY layout - 3 rows
  const swedishQwertyRow1 = ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "Å"];
  const swedishQwertyRow2 = ["A", "S", "D", "F", "G", "H", "J", "K", "L", "Ö", "Ä"];
  const swedishQwertyRow3 = ["Z", "X", "C", "V", "B", "N", "M"];

  const englishQwertyRow1 = ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"];
  const englishQwertyRow2 = ["A", "S", "D", "F", "G", "H", "J", "K", "L"];
  const englishQwertyRow3 = ["Z", "X", "C", "V", "B", "N", "M"];

  // Select rows based on language and layout
  const getRows = () => {
    if (layout === "qwerty") {
      return language === "sv" 
        ? [swedishQwertyRow1, swedishQwertyRow2, swedishQwertyRow3]
        : [englishQwertyRow1, englishQwertyRow2, englishQwertyRow3];
    }
    return language === "sv"
      ? [swedishAlphaRow1, swedishAlphaRow2, swedishAlphaRow3]
      : [englishAlphaRow1, englishAlphaRow2, englishAlphaRow3];
  };

  const [row1, row2, row3] = getRows();

  const getButtonStyle = (letter: string) => {
    if (!guessedLetters.has(letter)) {
      return "bg-white/90 hover:bg-gradient-to-br hover:from-primary hover:to-accent text-foreground hover:text-white shadow-lg hover:shadow-xl border border-primary/20 hover:border-transparent backdrop-blur-sm";
    }
    if (correctLetters.has(letter)) {
      return "bg-gradient-to-br from-success via-success/90 to-emerald-400 text-white shadow-lg shadow-success/30 border border-success/50 ring-2 ring-success/20";
    }
    return "bg-muted/30 text-muted-foreground/40 border border-muted/50 shadow-inner";
  };

  const renderButton = (letter: string, index: number) => (
    <motion.button
      key={letter}
      onClick={() => onGuess(letter)}
      disabled={disabled || guessedLetters.has(letter)}
      className={`
        w-7 h-7 sm:w-10 sm:h-10 md:w-11 md:h-11 lg:w-12 lg:h-12
        rounded-lg sm:rounded-2xl font-bold text-xs sm:text-base md:text-lg lg:text-xl
        transition-all duration-300 ease-out
        ${getButtonStyle(letter)}
        ${disabled || guessedLetters.has(letter) ? "cursor-not-allowed" : "cursor-pointer hover:scale-105 active:scale-95"}
      `}
      initial={{ opacity: 0, scale: 0.5, rotate: -10 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ delay: index * 0.025, type: "spring", stiffness: 400, damping: 15 }}
      whileTap={{ scale: 0.9 }}
      whileHover={!disabled && !guessedLetters.has(letter) ? { y: -4, rotate: 2 } : {}}
    >
      {letter}
    </motion.button>
  );

  const toggleLayout = () => {
    setLayout(prev => prev === "alphabetical" ? "qwerty" : "alphabetical");
  };

  return (
    <motion.div 
      className="flex flex-col gap-1 sm:gap-2 items-center px-1 sm:px-2 py-1.5 sm:py-3 bg-gradient-to-b from-muted/30 to-muted/10 rounded-xl sm:rounded-3xl backdrop-blur-sm w-full max-w-[320px] sm:max-w-md md:max-w-lg lg:max-w-xl"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Layout toggle button */}
      <motion.button
        onClick={toggleLayout}
        className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-1 sm:py-2 mb-0.5 sm:mb-2 text-[10px] sm:text-sm font-semibold text-foreground bg-white/80 hover:bg-white rounded-lg sm:rounded-xl border-2 border-primary/30 hover:border-primary shadow-md hover:shadow-lg transition-all"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        {layout === "alphabetical" ? "ABCD  ➔  Tangentbord" : "Tangentbord  ➔  ABCD"}
      </motion.button>

      <div className="flex gap-0.5 sm:gap-1.5 md:gap-2 justify-center flex-wrap">
        {row1.map((letter, index) => renderButton(letter, index))}
      </div>
      <div className="flex gap-0.5 sm:gap-1.5 md:gap-2 justify-center flex-wrap">
        {row2.map((letter, index) => renderButton(letter, index + row1.length))}
      </div>
      <div className="flex gap-0.5 sm:gap-1.5 md:gap-2 justify-center flex-wrap">
        {row3.map((letter, index) => renderButton(letter, index + row1.length + row2.length))}
      </div>
    </motion.div>
  );
};

export default Keyboard;
