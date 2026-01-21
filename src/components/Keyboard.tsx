import { motion } from "framer-motion";
import { Language } from "./LanguageSelector";

interface KeyboardProps {
  guessedLetters: Set<string>;
  correctLetters: Set<string>;
  onGuess: (letter: string) => void;
  disabled: boolean;
  language: Language;
}

const Keyboard = ({ guessedLetters, correctLetters, onGuess, disabled, language }: KeyboardProps) => {
  // Alphabet split into 3 rows - Swedish includes Å, Ä, Ö
  const swedishRow1 = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
  const swedishRow2 = ["K", "L", "M", "N", "O", "P", "Q", "R", "S", "T"];
  const swedishRow3 = ["U", "V", "W", "X", "Y", "Z", "Å", "Ä", "Ö"];
  
  const englishRow1 = ["A", "B", "C", "D", "E", "F", "G", "H", "I"];
  const englishRow2 = ["J", "K", "L", "M", "N", "O", "P", "Q", "R"];
  const englishRow3 = ["S", "T", "U", "V", "W", "X", "Y", "Z"];
  
  const row1 = language === "sv" ? swedishRow1 : englishRow1;
  const row2 = language === "sv" ? swedishRow2 : englishRow2;
  const row3 = language === "sv" ? swedishRow3 : englishRow3;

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
        w-11 h-11 sm:w-12 sm:h-12
        rounded-2xl font-bold text-lg sm:text-xl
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

  return (
    <motion.div 
      className="flex flex-col gap-2 items-center px-2 py-3 bg-gradient-to-b from-muted/30 to-muted/10 rounded-3xl backdrop-blur-sm"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex gap-2 justify-center">
        {row1.map((letter, index) => renderButton(letter, index))}
      </div>
      <div className="flex gap-2 justify-center">
        {row2.map((letter, index) => renderButton(letter, index + row1.length))}
      </div>
      <div className="flex gap-2 justify-center">
        {row3.map((letter, index) => renderButton(letter, index + row1.length + row2.length))}
      </div>
    </motion.div>
  );
};

export default Keyboard;
