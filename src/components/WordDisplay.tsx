import { motion } from "framer-motion";

interface WordDisplayProps {
  word: string;
  guessedLetters: Set<string>;
  gameOver: boolean;
}

const WordDisplay = ({ word, guessedLetters, gameOver }: WordDisplayProps) => {
  return (
    <div className="flex gap-1.5 sm:gap-2 md:gap-3 justify-center flex-wrap px-2 sm:px-4">
      {word.split("").map((letter, index) => {
        const isNonLetter = letter === "-" || letter === " ";
        const isGuessed = guessedLetters.has(letter);
        const showLetter = isNonLetter || isGuessed || gameOver;

        if (letter === " ") {
          return (
            <div key={index} className="w-3 sm:w-5 md:w-6" />
          );
        }

        return (
          <motion.div
            key={index}
            className={`w-8 h-10 sm:w-11 sm:h-13 md:w-13 md:h-15 lg:w-14 lg:h-16 flex items-center justify-center rounded-xl ${
              isNonLetter
                ? ""
                : showLetter && isGuessed
                  ? "bg-primary/15 border-2 border-primary/40 shadow-sm"
                  : showLetter && !isGuessed
                    ? "bg-destructive/10 border-2 border-destructive/30 shadow-sm"
                    : "bg-muted/60 border-2 border-border/50 shadow-inner"
            }`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08 }}
          >
            <motion.span
              className={`text-lg sm:text-2xl md:text-3xl lg:text-4xl font-bold ${
                !isGuessed && !isNonLetter && gameOver ? "text-destructive" : "text-foreground"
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
