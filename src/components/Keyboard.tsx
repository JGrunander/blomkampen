import { motion } from "framer-motion";

interface KeyboardProps {
  guessedLetters: Set<string>;
  correctLetters: Set<string>;
  onGuess: (letter: string) => void;
  disabled: boolean;
}

const Keyboard = ({ guessedLetters, correctLetters, onGuess, disabled }: KeyboardProps) => {
  const rows = [
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "Å"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L", "Ö", "Ä"],
    ["Z", "X", "C", "V", "B", "N", "M"],
  ];

  const getButtonStyle = (letter: string) => {
    if (!guessedLetters.has(letter)) {
      return "bg-card hover:bg-primary hover:text-primary-foreground shadow-button border-2 border-primary/20";
    }
    if (correctLetters.has(letter)) {
      return "bg-success text-success-foreground shadow-soft";
    }
    return "bg-muted text-muted-foreground opacity-50";
  };

  return (
    <div className="flex flex-col gap-2 items-center px-2">
      {rows.map((row, rowIndex) => (
        <motion.div
          key={rowIndex}
          className="flex gap-1 sm:gap-2 justify-center flex-wrap"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: rowIndex * 0.1 }}
        >
          {row.map((letter) => (
            <motion.button
              key={letter}
              onClick={() => onGuess(letter)}
              disabled={disabled || guessedLetters.has(letter)}
              className={`
                w-8 h-10 sm:w-10 sm:h-12 md:w-12 md:h-14
                rounded-xl font-bold text-base sm:text-lg md:text-xl
                transition-all duration-200
                btn-bounce
                ${getButtonStyle(letter)}
                ${disabled || guessedLetters.has(letter) ? "cursor-not-allowed" : "cursor-pointer"}
              `}
              whileTap={{ scale: 0.9 }}
            >
              {letter}
            </motion.button>
          ))}
        </motion.div>
      ))}
    </div>
  );
};

export default Keyboard;
