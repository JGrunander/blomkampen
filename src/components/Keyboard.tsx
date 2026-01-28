import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Language } from "./LanguageSelector";
import { Slider } from "./ui/slider";

export type KeyboardLayout = "alphabetical" | "qwerty";
export type RowCount = 3 | 4 | 5 | 6;
export type LetterSize = 1 | 2 | 3 | 4 | 5;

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
  const [userSetRowCount, setUserSetRowCount] = useState(false); // Track if user manually set rows
  const [letterSize, setLetterSize] = useState<LetterSize>(1);
  const keyboardRef = useRef<HTMLDivElement>(null);

  // Auto-adjust rows if keyboard overflows (only if user hasn't manually set it)
  useEffect(() => {
    const checkOverflow = () => {
      if (keyboardRef.current && layout === "alphabetical" && !userSetRowCount) {
        const container = keyboardRef.current;
        const isOverflowing = container.scrollWidth > container.clientWidth;
        
        if (isOverflowing && rowCount === 3) {
          setRowCount(4);
        }
      }
    };

    const timer = setTimeout(checkOverflow, 100);
    window.addEventListener('resize', checkOverflow);
    
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', checkOverflow);
    };
  }, [layout, language, rowCount, userSetRowCount]);

  const handleRowCountChange = (count: RowCount) => {
    setRowCount(count);
    setUserSetRowCount(true);
  };

  // Alphabetical layout - 3 rows
  const swedishAlpha3 = [
    ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"],
    ["K", "L", "M", "N", "O", "P", "Q", "R", "S"],
    ["T", "U", "V", "W", "X", "Y", "Z", "Å", "Ä", "Ö"]
  ];
  const swedishAlpha4 = [
    ["A", "B", "C", "D", "E", "F", "G", "H"],
    ["I", "J", "K", "L", "M", "N", "O"],
    ["P", "Q", "R", "S", "T", "U", "V"],
    ["W", "X", "Y", "Z", "Å", "Ä", "Ö"]
  ];
  const swedishAlpha5 = [
    ["A", "B", "C", "D", "E", "F"],
    ["G", "H", "I", "J", "K", "L"],
    ["M", "N", "O", "P", "Q", "R"],
    ["S", "T", "U", "V", "W", "X"],
    ["Y", "Z", "Å", "Ä", "Ö"]
  ];
  const swedishAlpha6 = [
    ["A", "B", "C", "D", "E"],
    ["F", "G", "H", "I", "J"],
    ["K", "L", "M", "N", "O"],
    ["P", "Q", "R", "S", "T"],
    ["U", "V", "W", "X", "Y"],
    ["Z", "Å", "Ä", "Ö"]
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
  const englishAlpha5 = [
    ["A", "B", "C", "D", "E", "F"],
    ["G", "H", "I", "J", "K", "L"],
    ["M", "N", "O", "P", "Q", "R"],
    ["S", "T", "U", "V", "W"],
    ["X", "Y", "Z"]
  ];
  const englishAlpha6 = [
    ["A", "B", "C", "D", "E"],
    ["F", "G", "H", "I", "J"],
    ["K", "L", "M", "N", "O"],
    ["P", "Q", "R", "S", "T"],
    ["U", "V", "W", "X", "Y"],
    ["Z"]
  ];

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
  const serbianAlpha5 = [
    ["А", "Б", "В", "Г", "Д", "Ђ"],
    ["Е", "Ж", "З", "И", "Ј", "К"],
    ["Л", "Љ", "М", "Н", "Њ", "О"],
    ["П", "Р", "С", "Т", "Ћ", "У"],
    ["Ф", "Х", "Ц", "Ч", "Џ", "Ш"]
  ];
  const serbianAlpha6 = [
    ["А", "Б", "В", "Г", "Д"],
    ["Ђ", "Е", "Ж", "З", "И"],
    ["Ј", "К", "Л", "Љ", "М"],
    ["Н", "Њ", "О", "П", "Р"],
    ["С", "Т", "Ћ", "У", "Ф"],
    ["Х", "Ц", "Ч", "Џ", "Ш"]
  ];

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

  const serbianQwerty = [
    ["Љ", "Њ", "Е", "Р", "Т", "З", "У", "И", "О", "П", "Ш"],
    ["А", "С", "Д", "Ф", "Г", "Х", "Ј", "К", "Л", "Ч", "Ћ"],
    ["Ѕ", "Џ", "Ц", "В", "Б", "Н", "М", "Ђ", "Ж"]
  ];

  const getRows = () => {
    if (language === "sr") {
      if (layout === "qwerty") {
        return serbianQwerty;
      }
      if (rowCount === 6) return serbianAlpha6;
      if (rowCount === 5) return serbianAlpha5;
      if (rowCount === 4) return serbianAlpha4;
      return serbianAlpha3;
    }
    if (layout === "qwerty") {
      return language === "sv" ? swedishQwerty : englishQwerty;
    }
    if (language === "sv") {
      if (rowCount === 6) return swedishAlpha6;
      if (rowCount === 5) return swedishAlpha5;
      if (rowCount === 4) return swedishAlpha4;
      return swedishAlpha3;
    }
    if (rowCount === 6) return englishAlpha6;
    if (rowCount === 5) return englishAlpha5;
    if (rowCount === 4) return englishAlpha4;
    return englishAlpha3;
  };

  const rows = getRows();
  const isQwerty = layout === "qwerty";
  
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
    },
    4: {
      button: "w-14 h-14 sm:w-16 sm:h-16 md:w-18 md:h-18 lg:w-20 lg:h-20",
      text: "text-2xl sm:text-3xl md:text-4xl lg:text-5xl",
      buttonQwerty: "w-[42px] h-[50px] sm:w-12 sm:h-14 md:w-16 md:h-16 lg:w-20 lg:h-20",
      textQwerty: "text-xl sm:text-2xl md:text-3xl lg:text-4xl"
    },
    5: {
      button: "w-16 h-16 sm:w-18 sm:h-18 md:w-20 md:h-20 lg:w-24 lg:h-24",
      text: "text-3xl sm:text-4xl md:text-5xl lg:text-6xl",
      buttonQwerty: "w-[46px] h-[54px] sm:w-14 sm:h-16 md:w-18 md:h-18 lg:w-24 lg:h-24",
      textQwerty: "text-2xl sm:text-3xl md:text-4xl lg:text-5xl"
    }
  };
  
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

  let cumulativeIndex = 0;

  return (
    <div className="relative w-full">
      {/* Vertical zoom slider - right side */}
      <div className="absolute -right-8 sm:-right-10 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1 z-50">
        <span className="text-[8px] sm:text-[10px] font-bold text-primary/70 uppercase tracking-wide mb-1">
          {language === "sr" ? "Зум" : "Zoom"}
        </span>
        <div className="h-24 sm:h-32 flex items-center">
          <input
            type="range"
            min="1"
            max="5"
            step="1"
            value={letterSize}
            onChange={(e) => setLetterSize(parseInt(e.target.value) as LetterSize)}
            className="h-20 sm:h-28 accent-primary cursor-pointer"
            style={{
              writingMode: 'vertical-lr',
              direction: 'rtl',
            }}
          />
        </div>
        <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-gradient-to-br from-primary to-primary/80 text-white shadow-md flex items-center justify-center text-[9px] sm:text-[10px] font-bold">
          {letterSize}x
        </div>
      </div>

      <motion.div 
        className="flex flex-col gap-1 sm:gap-1.5 md:gap-2 items-center px-1 sm:px-3 py-2 sm:py-3 bg-gradient-to-b from-muted/30 to-muted/10 rounded-xl sm:rounded-3xl backdrop-blur-sm w-full"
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

        {/* Keyboard rows */}
        <div 
          ref={keyboardRef}
          className={`flex flex-col gap-1 sm:gap-1.5 md:gap-2 items-center ${
            isQwerty && hasLongRows ? "max-w-[320px] sm:max-w-md md:max-w-lg" : "max-w-[340px] sm:max-w-md md:max-w-lg"
          }`}
        >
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

        {/* Row count selector - centered below keyboard (only for alphabetical) */}
        {!isQwerty && (
          <div className="flex items-center justify-center mt-1 sm:mt-2">
            <div className="flex items-center gap-1.5 sm:gap-2 py-1.5 px-2 sm:px-3 bg-gradient-to-r from-white/90 to-white/70 rounded-full border border-primary/20 shadow-md backdrop-blur-sm">
              <span className="text-[8px] sm:text-[10px] font-bold text-primary/70 uppercase tracking-wide">
                {language === "sr" ? "Реда" : "Rader"}
              </span>
              <div className="flex gap-1">
                <motion.button
                  onClick={() => handleRowCountChange(3)}
                  className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full text-[10px] sm:text-xs font-bold transition-all flex items-center justify-center ${
                    rowCount === 3 
                      ? "bg-gradient-to-br from-primary to-primary/80 text-white shadow-md ring-2 ring-primary/30" 
                      : "bg-muted/40 text-muted-foreground hover:bg-muted/60"
                  }`}
                  whileTap={{ scale: 0.9 }}
                  whileHover={{ scale: 1.05 }}
                >
                  3
                </motion.button>
                <motion.button
                  onClick={() => handleRowCountChange(4)}
                  className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full text-[10px] sm:text-xs font-bold transition-all flex items-center justify-center ${
                    rowCount === 4 
                      ? "bg-gradient-to-br from-primary to-primary/80 text-white shadow-md ring-2 ring-primary/30" 
                      : "bg-muted/40 text-muted-foreground hover:bg-muted/60"
                  }`}
                  whileTap={{ scale: 0.9 }}
                  whileHover={{ scale: 1.05 }}
                >
                  4
                </motion.button>
                <motion.button
                  onClick={() => handleRowCountChange(5)}
                  className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full text-[10px] sm:text-xs font-bold transition-all flex items-center justify-center ${
                    rowCount === 5 
                      ? "bg-gradient-to-br from-primary to-primary/80 text-white shadow-md ring-2 ring-primary/30"
                      : "bg-muted/40 text-muted-foreground hover:bg-muted/60"
                  }`}
                  whileTap={{ scale: 0.9 }}
                  whileHover={{ scale: 1.05 }}
                >
                  5
                </motion.button>
                <motion.button
                  onClick={() => handleRowCountChange(6)}
                  className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full text-[10px] sm:text-xs font-bold transition-all flex items-center justify-center ${
                    rowCount === 6 
                      ? "bg-gradient-to-br from-primary to-primary/80 text-white shadow-md ring-2 ring-primary/30"
                      : "bg-muted/40 text-muted-foreground hover:bg-muted/60"
                  }`}
                  whileTap={{ scale: 0.9 }}
                  whileHover={{ scale: 1.05 }}
                >
                  6
                </motion.button>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Keyboard;
