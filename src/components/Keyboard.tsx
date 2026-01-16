import { motion } from "framer-motion";

interface KeyboardProps {
  guessedLetters: Set<string>;
  correctLetters: Set<string>;
  onGuess: (letter: string) => void;
  disabled: boolean;
}

const Keyboard = ({ guessedLetters, correctLetters, onGuess, disabled }: KeyboardProps) => {
  // Swedish alphabet in order A-Ö
  const alphabet = [
    "A", "B", "C", "D", "E", "F", "G", "H", "I", "J",
    "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T",
    "U", "V", "W", "X", "Y", "Z", "Å", "Ä", "Ö"
  ];

  const getButtonStyle = (letter: string) => {
    if (!guessedLetters.has(letter)) {
      return "bg-gradient-to-br from-primary/20 to-secondary/30 hover:from-primary hover:to-primary text-foreground hover:text-primary-foreground shadow-md border-2 border-primary/30 hover:border-primary";
    }
    if (correctLetters.has(letter)) {
      return "bg-gradient-to-br from-success to-success/80 text-success-foreground shadow-lg border-2 border-success";
    }
    return "bg-muted/50 text-muted-foreground/50 border-2 border-muted";
  };

  return (
    <motion.div 
      className="flex flex-wrap gap-2 justify-center max-w-md mx-auto px-2"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {alphabet.map((letter, index) => (
        <motion.button
          key={letter}
          onClick={() => onGuess(letter)}
          disabled={disabled || guessedLetters.has(letter)}
          className={`
            w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12
            rounded-xl font-bold text-lg sm:text-xl
            transition-all duration-200
            ${getButtonStyle(letter)}
            ${disabled || guessedLetters.has(letter) ? "cursor-not-allowed" : "cursor-pointer hover:scale-110"}
          `}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: index * 0.02, type: "spring", stiffness: 300 }}
          whileTap={{ scale: 0.9 }}
          whileHover={!disabled && !guessedLetters.has(letter) ? { y: -4 } : {}}
        >
          {letter}
        </motion.button>
      ))}
    </motion.div>
  );
};

export default Keyboard;
