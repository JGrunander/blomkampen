import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronUp, ChevronDown } from "lucide-react";
import { Language } from "./LanguageSelector";

export type KeyboardLayout = "alphabetical" | "qwerty";
export type RowCount = 3 | 4;

interface KeyboardProps {
  guessedLetters: Set<string>;
  correctLetters: Set<string>;
  onGuess: (letter: string) => void;
  disabled: boolean;
  language: Language;
}

const Keyboard = ({ guessedLetters, correctLetters, onGuess, disabled, language }: KeyboardProps) => {
  const [layout, setLayout] = useState<KeyboardLayout>("alphabetical");
  const [rowCount, setRowCount] = useState<RowCount>(3);

  // Alphabetical layout - 3 rows
  const swedishAlpha3 = [
    ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"],
    ["K", "L", "M", "N", "O", "P", "Q", "R", "S"],
    ["T", "U", "V", "W", "X", "Y", "Z", "Å", "Ä", "Ö"]
  ];
  // Alphabetical layout - 4 rows
  const swedishAlpha4 = [
    ["A", "B", "C", "D", "E", "F", "G", "H"],
    ["I", "J", "K", "L", "M", "N", "O"],
    ["P", "Q", "R", "S", "T", "U", "V"],
    ["W", "X", "Y", "Z", "Å", "Ä", "Ö"]
  ];
  
  const englishAlpha3 = [
    ["A", "B", "C", "D", "E", "F", "G", "H", "I"],
    ["J", "K", "L", "M", "N", "O", "P", "Q", "R"],
    ["S", "T", "U", "V", "W", "X", "Y", "Z"]
  ];
  const englishAlpha4 = [
    ["A", "B", "C", "D", "E", "F", "G"],
    ["H", "I", "J", "K", "L", "M", "N"],
    ["O", "P", "Q", "R", "S", "T"],
    ["U", "V", "W", "X", "Y", "Z"]
  ];

  // Serbian Cyrillic alphabetical layout
  const serbianAlpha3 = [
    ["А", "Б", "В", "Г", "Д", "Ђ", "Е", "Ж", "З", "И"],
    ["Ј", "К", "Л", "Љ", "М", "Н", "Њ", "О", "П", "Р"],
    ["С", "Т", "Ћ", "У", "Ф", "Х", "Ц", "Ч", "Џ", "Ш"]
  ];
  const serbianAlpha4 = [
    ["А", "Б", "В", "Г", "Д", "Ђ", "Е", "Ж"],
    ["З", "И", "Ј", "К", "Л", "Љ", "М", "Н"],
    ["Њ", "О", "П", "Р", "С", "Т", "Ћ", "У"],
    ["Ф", "Х", "Ц", "Ч", "Џ", "Ш"]
  ];

  // QWERTY layout - 3 rows
  const swedishQwerty3 = [
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "Å"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L", "Ö", "Ä"],
    ["Z", "X", "C", "V", "B", "N", "M"]
  ];
  // QWERTY layout - 4 rows
  const swedishQwerty4 = [
    ["Q", "W", "E", "R", "T", "Y", "U", "I"],
    ["O", "P", "Å", "A", "S", "D", "F", "G"],
    ["H", "J", "K", "L", "Ö", "Ä"],
    ["Z", "X", "C", "V", "B", "N", "M"]
  ];

  const englishQwerty3 = [
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
    ["Z", "X", "C", "V", "B", "N", "M"]
  ];
  const englishQwerty4 = [
    ["Q", "W", "E", "R", "T", "Y", "U"],
    ["I", "O", "P", "A", "S", "D", "F"],
    ["G", "H", "J", "K", "L"],
    ["Z", "X", "C", "V", "B", "N", "M"]
  ];

  // Serbian QWERTY-style layout
  const serbianQwerty3 = [
    ["Љ", "Њ", "Е", "Р", "Т", "З", "У", "И", "О", "П", "Ш"],
    ["А", "С", "Д", "Ф", "Г", "Х", "Ј", "К", "Л", "Ч", "Ћ"],
    ["Ѕ", "Џ", "Ц", "В", "Б", "Н", "М", "Ђ", "Ж"]
  ];
  const serbianQwerty4 = [
    ["Љ", "Њ", "Е", "Р", "Т", "З", "У", "И"],
    ["О", "П", "Ш", "А", "С", "Д", "Ф", "Г"],
    ["Х", "Ј", "К", "Л", "Ч", "Ћ"],
    ["Ѕ", "Џ", "Ц", "В", "Б", "Н", "М", "Ђ", "Ж"]
  ];

  // Select rows based on language, layout, and row count
  const getRows = () => {
    const use4Rows = rowCount === 4;
    
    if (language === "sr") {
      if (layout === "qwerty") {
        return use4Rows ? serbianQwerty4 : serbianQwerty3;
      }
      return use4Rows ? serbianAlpha4 : serbianAlpha3;
    }
    if (layout === "qwerty") {
      if (language === "sv") {
        return use4Rows ? swedishQwerty4 : swedishQwerty3;
      }
      return use4Rows ? englishQwerty4 : englishQwerty3;
    }
    if (language === "sv") {
      return use4Rows ? swedishAlpha4 : swedishAlpha3;
    }
    return use4Rows ? englishAlpha4 : englishAlpha3;
  };

  const rows = getRows();
  const isQwerty = layout === "qwerty";
  // Check if any row has more than 9 keys (needs smaller buttons)
  const hasLongRows = rows.some(row => row.length > 9);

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
        ${isQwerty && hasLongRows 
          ? "w-[30px] h-[38px] sm:w-9 sm:h-10 md:w-11 md:h-12 lg:w-14 lg:h-14 text-sm sm:text-base md:text-lg lg:text-xl" 
          : "w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12 lg:w-14 lg:h-14 text-base sm:text-lg md:text-xl lg:text-2xl"
        }
        rounded-lg sm:rounded-xl md:rounded-2xl font-bold
        transition-all duration-300 ease-out
        ${getButtonStyle(letter)}
        ${disabled || guessedLetters.has(letter) ? "cursor-not-allowed" : "cursor-pointer hover:scale-105 active:scale-95"}
      `}
      initial={{ opacity: 0, scale: 0.5, rotate: -10 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ delay: index * 0.02, type: "spring", stiffness: 400, damping: 15 }}
      whileTap={{ scale: 0.9 }}
      whileHover={!disabled && !guessedLetters.has(letter) ? { y: -4, rotate: 2 } : {}}
    >
      {letter}
    </motion.button>
  );

  const toggleLayout = () => {
    setLayout(prev => prev === "alphabetical" ? "qwerty" : "alphabetical");
  };

  const getToggleText = () => {
    if (language === "sr") {
      return layout === "alphabetical" ? "АБВГ  ➔  Тастатура" : "Тастатура  ➔  АБВГ";
    }
    return layout === "alphabetical" ? "ABCD  ➔  Tangentbord" : "Tangentbord  ➔  ABCD";
  };

  // Calculate cumulative index for animation
  let cumulativeIndex = 0;

  return (
    <motion.div 
      className={`flex flex-col gap-1 sm:gap-1.5 md:gap-2 items-center px-1 sm:px-3 py-2 sm:py-3 bg-gradient-to-b from-muted/30 to-muted/10 rounded-xl sm:rounded-3xl backdrop-blur-sm w-full ${
        isQwerty && hasLongRows ? "max-w-[360px] sm:max-w-md md:max-w-lg lg:max-w-xl" : "max-w-[380px] sm:max-w-md md:max-w-lg lg:max-w-xl"
      }`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Layout toggle and row count controls */}
      <div className="flex items-center gap-2 sm:gap-3 mb-0.5 sm:mb-2">
        <motion.button
          onClick={toggleLayout}
          className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-1 sm:py-2 text-[10px] sm:text-sm font-semibold text-foreground bg-white/80 hover:bg-white rounded-lg sm:rounded-xl border-2 border-primary/30 hover:border-primary shadow-md hover:shadow-lg transition-all"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {getToggleText()}
        </motion.button>
        
        {/* Row count selector */}
        <div className="flex items-center gap-1 px-2 py-1 bg-white/80 rounded-lg sm:rounded-xl border-2 border-primary/30 shadow-md">
          <span className="text-[10px] sm:text-sm font-semibold text-foreground">{rowCount}</span>
          <span className="text-[10px] sm:text-sm text-muted-foreground">{language === "sr" ? "реда" : "rader"}</span>
          <div className="flex flex-col ml-1">
            <motion.button
              onClick={() => setRowCount(3)}
              disabled={rowCount === 3}
              className={`p-0.5 rounded transition-colors ${rowCount === 3 ? "text-muted-foreground/30" : "text-primary hover:text-primary/80"}`}
              whileTap={{ scale: 0.9 }}
            >
              <ChevronUp className="w-3 h-3 sm:w-4 sm:h-4" />
            </motion.button>
            <motion.button
              onClick={() => setRowCount(4)}
              disabled={rowCount === 4}
              className={`p-0.5 rounded transition-colors ${rowCount === 4 ? "text-muted-foreground/30" : "text-primary hover:text-primary/80"}`}
              whileTap={{ scale: 0.9 }}
            >
              <ChevronDown className="w-3 h-3 sm:w-4 sm:h-4" />
            </motion.button>
          </div>
        </div>
      </div>

      {rows.map((row, rowIndex) => {
        const startIndex = cumulativeIndex;
        cumulativeIndex += row.length;
        return (
          <div key={rowIndex} className={`flex ${isQwerty && hasLongRows ? "gap-[3px] sm:gap-1.5" : "gap-1.5 sm:gap-2"} md:gap-2.5 justify-center`}>
            {row.map((letter, index) => renderButton(letter, startIndex + index))}
          </div>
        );
      })}
    </motion.div>
  );
};

export default Keyboard;
