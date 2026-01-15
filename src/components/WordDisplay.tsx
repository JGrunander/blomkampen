import { motion } from "framer-motion";

interface WordDisplayProps {
  word: string;
  guessedLetters: Set<string>;
  gameOver: boolean;
}

const WordDisplay = ({ word, guessedLetters, gameOver }: WordDisplayProps) => {
  return (
    <div className="flex gap-2 sm:gap-3 justify-center flex-wrap px-4">
      {word.split("").map((letter, index) => {
        const isGuessed = guessedLetters.has(letter);
        const showLetter = isGuessed || gameOver;
        
        return (
          <motion.div
            key={index}
            className="w-10 h-12 sm:w-14 sm:h-16 flex items-center justify-center border-b-4 border-primary"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <motion.span
              className={`text-2xl sm:text-4xl font-bold ${
                !isGuessed && gameOver ? "text-destructive" : "text-foreground"
              }`}
              initial={showLetter ? { scale: 0 } : {}}
              animate={showLetter ? { scale: 1 } : {}}
              transition={{ type: "spring", stiffness: 300, damping: 15 }}
            >
              {showLetter ? letter : ""}
            </motion.span>
          </motion.div>
        );
      })}
    </div>
  );
};

export default WordDisplay;
