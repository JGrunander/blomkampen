import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronUp, ChevronDown, Info, AArrowUp, AArrowDown } from "lucide-react";
import { Language } from "./LanguageSelector";

export type KeyboardLayout = "alphabetical" | "qwerty";
export type RowCount = 3 | 4;
export type LetterSize = 1 | 2 | 3;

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
  const [letterSize, setLetterSize] = useState<LetterSize>(1);
  const [showTooltip, setShowTooltip] = useState(false);
  const [autoAdjusted, setAutoAdjusted] = useState(false);
  const keyboardRef = useRef<HTMLDivElement>(null);

  // Auto-adjust rows if keyboard overflows
  useEffect(() => {
    const checkOverflow = () => {
      if (keyboardRef.current && layout === "alphabetical") {
        const container = keyboardRef.current;
        const isOverflowing = container.scrollWidth > container.clientWidth;
        
        if (isOverflowing && rowCount === 3) {
          setRowCount(4);
          setAutoAdjusted(true);
          // Show tooltip briefly when auto-adjusted
          setShowTooltip(true);
          setTimeout(() => setShowTooltip(false), 3000);
        }
      }
    };

    // Check on mount and when layout/language changes
    const timer = setTimeout(checkOverflow, 100);
    window.addEventListener('resize', checkOverflow);
    
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', checkOverflow);
    };
  }, [layout, language, rowCount]);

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

  // QWERTY layout - always 3 rows (like a real keyboard)
  const swedishQwerty = [
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "Å"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L", "Ö", "Ä"],
    ["Z", "X", "C", "V", "B", "N", "M"]
  ];

  const englishQwerty = [
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
    ["Z", "X", "C", "V", "B", "N", "M"]
  ];

  // Serbian QWERTY-style layout
  const serbianQwerty = [
    ["Љ", "Њ", "Е", "Р", "Т", "З", "У", "И", "О", "П", "Ш"],
    ["А", "С", "Д", "Ф", "Г", "Х", "Ј", "К", "Л", "Ч", "Ћ"],
    ["Ѕ", "Џ", "Ц", "В", "Б", "Н", "М", "Ђ", "Ж"]
  ];

  // Select rows based on language, layout, and row count (only alphabetical uses rowCount)
  const getRows = () => {
    const use4Rows = rowCount === 4;
    
    if (language === "sr") {
      if (layout === "qwerty") {
        return serbianQwerty;
      }
      return use4Rows ? serbianAlpha4 : serbianAlpha3;
    }
    if (layout === "qwerty") {
      return language === "sv" ? swedishQwerty : englishQwerty;
    }
    if (language === "sv") {
      return use4Rows ? swedishAlpha4 : swedishAlpha3;
    }
    return use4Rows ? englishAlpha4 : englishAlpha3;
  };

  const rows = getRows();
  const isQwerty = layout === "qwerty";
  
  // Size multipliers for letter size setting
  const sizeClasses = {
    1: {
      button: "w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12 lg:w-14 lg:h-14",
      text: "text-base sm:text-lg md:text-xl lg:text-2xl",
      buttonQwerty: "w-[30px] h-[38px] sm:w-9 sm:h-10 md:w-11 md:h-12 lg:w-14 lg:h-14",
      textQwerty: "text-sm sm:text-base md:text-lg lg:text-xl"
    },
    2: {
      button: "w-11 h-11 sm:w-12 sm:h-12 md:w-14 md:h-14 lg:w-16 lg:h-16",
      text: "text-lg sm:text-xl md:text-2xl lg:text-3xl",
      buttonQwerty: "w-[34px] h-[42px] sm:w-10 sm:h-11 md:w-12 md:h-13 lg:w-16 lg:h-16",
      textQwerty: "text-base sm:text-lg md:text-xl lg:text-2xl"
    },
    3: {
      button: "w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 lg:w-18 lg:h-18",
      text: "text-xl sm:text-2xl md:text-3xl lg:text-4xl",
      buttonQwerty: "w-[38px] h-[46px] sm:w-11 sm:h-12 md:w-14 md:h-14 lg:w-18 lg:h-18",
      textQwerty: "text-lg sm:text-xl md:text-2xl lg:text-3xl"
    }
  };
  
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

  const currentSize = sizeClasses[letterSize];
  
  const renderButton = (letter: string, index: number) => (
    <motion.button
      key={letter}
      onClick={() => onGuess(letter)}
      disabled={disabled || guessedLetters.has(letter)}
      className={`
        ${isQwerty && hasLongRows 
          ? `${currentSize.buttonQwerty} ${currentSize.textQwerty}` 
          : `${currentSize.button} ${currentSize.text}`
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
      ref={keyboardRef}
      className="flex flex-col gap-1 sm:gap-1.5 md:gap-2 items-center px-1 sm:px-3 py-2 sm:py-3 bg-gradient-to-b from-muted/30 to-muted/10 rounded-xl sm:rounded-3xl backdrop-blur-sm w-full overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Layout toggle - centered above keyboard */}
      <div className="flex items-center justify-center mb-0.5 sm:mb-2">
        <motion.button
          onClick={toggleLayout}
          className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-1 sm:py-2 text-[10px] sm:text-sm font-semibold text-foreground bg-white/80 hover:bg-white rounded-lg sm:rounded-xl border-2 border-primary/30 hover:border-primary shadow-md hover:shadow-lg transition-all"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {getToggleText()}
        </motion.button>
      </div>

      {/* Keyboard with side controls */}
      <div className="flex items-center gap-1 sm:gap-2">
        {/* Row count selector - LEFT side (only for alphabetical) */}
        {!isQwerty && (
          <div className="relative flex flex-col items-center gap-1 px-1.5 py-1.5 bg-white/80 rounded-lg sm:rounded-xl border-2 border-primary/30 shadow-md">
            <span className="text-[9px] sm:text-xs font-semibold text-foreground">{rowCount}</span>
            <span className="text-[8px] sm:text-[10px] text-muted-foreground">{language === "sr" ? "реда" : "rader"}</span>
            <div className="flex flex-col">
              <motion.button
                onClick={() => { setRowCount(3); setAutoAdjusted(false); }}
                disabled={rowCount === 3}
                className={`p-0.5 rounded transition-colors ${rowCount === 3 ? "text-muted-foreground/30" : "text-primary hover:text-primary/80"}`}
                whileTap={{ scale: 0.9 }}
              >
                <ChevronUp className="w-3 h-3 sm:w-4 sm:h-4" />
              </motion.button>
              <motion.button
                onClick={() => { setRowCount(4); setAutoAdjusted(false); }}
                disabled={rowCount === 4}
                className={`p-0.5 rounded transition-colors ${rowCount === 4 ? "text-muted-foreground/30" : "text-primary hover:text-primary/80"}`}
                whileTap={{ scale: 0.9 }}
              >
                <ChevronDown className="w-3 h-3 sm:w-4 sm:h-4" />
              </motion.button>
            </div>
            
            {/* Info bubble */}
            <motion.button
              onClick={() => setShowTooltip(!showTooltip)}
              className="p-0.5 text-muted-foreground/60 hover:text-primary transition-colors"
              whileTap={{ scale: 0.9 }}
            >
              <Info className="w-3 h-3 sm:w-4 sm:h-4" />
            </motion.button>
            
            {/* Tooltip */}
            <AnimatePresence>
              {showTooltip && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, x: -5 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.9, x: -5 }}
                  className="absolute left-full ml-2 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-foreground text-background text-[10px] sm:text-xs rounded-lg shadow-lg whitespace-nowrap z-50"
                >
                  {autoAdjusted 
                    ? (language === "sr" ? "Аутоматски прилагођено!" : "Automatiskt anpassat!")
                    : (language === "sr" ? "Мање редова = веће дугмиће" : "Färre rader = större knappar")
                  }
                  <div className="absolute right-full top-1/2 -translate-y-1/2 w-0 h-0 border-t-4 border-b-4 border-r-4 border-t-transparent border-b-transparent border-r-foreground" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Keyboard rows */}
        <div className={`flex flex-col gap-1 sm:gap-1.5 md:gap-2 items-center ${
          isQwerty && hasLongRows ? "max-w-[320px] sm:max-w-md md:max-w-lg" : "max-w-[340px] sm:max-w-md md:max-w-lg"
        }`}>
          {rows.map((row, rowIndex) => {
            const startIndex = cumulativeIndex;
            cumulativeIndex += row.length;
            return (
              <div key={rowIndex} className={`flex ${isQwerty && hasLongRows ? "gap-[3px] sm:gap-1.5" : "gap-1.5 sm:gap-2"} md:gap-2.5 justify-center`}>
                {row.map((letter, index) => renderButton(letter, startIndex + index))}
              </div>
            );
          })}
        </div>

        {/* Letter size selector - RIGHT side */}
        <div className="flex flex-col items-center gap-1 px-1.5 py-1.5 bg-white/80 rounded-lg sm:rounded-xl border-2 border-primary/30 shadow-md">
          <span className="text-[10px] sm:text-sm font-bold text-foreground">Aa</span>
          <div className="flex flex-col">
            <motion.button
              onClick={() => setLetterSize(prev => Math.min(3, prev + 1) as LetterSize)}
              disabled={letterSize === 3}
              className={`p-0.5 rounded transition-colors ${letterSize === 3 ? "text-muted-foreground/30" : "text-primary hover:text-primary/80"}`}
              whileTap={{ scale: 0.9 }}
            >
              <AArrowUp className="w-3 h-3 sm:w-4 sm:h-4" />
            </motion.button>
            <motion.button
              onClick={() => setLetterSize(prev => Math.max(1, prev - 1) as LetterSize)}
              disabled={letterSize === 1}
              className={`p-0.5 rounded transition-colors ${letterSize === 1 ? "text-muted-foreground/30" : "text-primary hover:text-primary/80"}`}
              whileTap={{ scale: 0.9 }}
            >
              <AArrowDown className="w-3 h-3 sm:w-4 sm:h-4" />
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Keyboard;
