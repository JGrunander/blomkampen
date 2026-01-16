import { motion } from "framer-motion";

interface KeyboardProps {
  guessedLetters: Set<string>;
  correctLetters: Set<string>;
  onGuess: (letter: string) => void;
  disabled: boolean;
}

const Keyboard = ({ guessedLetters, correctLetters, onGuess, disabled }: KeyboardProps) => {
  // Swedish alphabet split into 2 rows
  const row1 = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O"];
  const row2 = ["P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z", "Å", "Ä", "Ö"];

  const getButtonStyle = (letter: string) => {
    if (!guessedLetters.has(letter)) {
      return "bg-gradient-to-br from-primary/20 to-secondary/30 hover:from-primary hover:to-primary text-foreground hover:text-primary-foreground shadow-md border-2 border-primary/30 hover:border-primary";
    }
    if (correctLetters.has(letter)) {
      return "bg-gradient-to-br from-success to-success/80 text-success-foreground shadow-lg border-2 border-success";
    }
    return "bg-muted/50 text-muted-foreground/50 border-2 border-muted";
  };

  const renderButton = (letter: string, index: number) => (
    <motion.button
      key={letter}
      onClick={() => onGuess(letter)}
      disabled={disabled || guessedLetters.has(letter)}
      className={`
        w-10 h-10 sm:w-11 sm:h-11
        rounded-xl font-bold text-base sm:text-lg
        transition-all duration-200
        ${getButtonStyle(letter)}
        ${disabled || guessedLetters.has(letter) ? "cursor-not-allowed" : "cursor-pointer hover:scale-110"}
      `}
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.02, type: "spring", stiffness: 300 }}
      whileTap={{ scale: 0.9 }}
      whileHover={!disabled && !guessedLetters.has(letter) ? { y: -2 } : {}}
    >
      {letter}
    </motion.button>
  );

  return (
    <motion.div 
      className="flex flex-col gap-1.5 items-center px-2"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex gap-1.5 justify-center">
        {row1.map((letter, index) => renderButton(letter, index))}
      </div>
      <div className="flex gap-1.5 justify-center">
        {row2.map((letter, index) => renderButton(letter, index + row1.length))}
      </div>
    </motion.div>
  );
};

export default Keyboard;
