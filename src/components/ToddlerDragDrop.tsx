import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Language } from "./LanguageSelector";
import { useLetterSounds } from "@/hooks/useLetterSounds";

interface ToddlerDragDropProps {
  word: string;
  guessedLetters: Set<string>;
  onGuess: (letter: string) => void;
  language: Language;
  gameOver: boolean;
}

interface DragState {
  letter: string;
  x: number;
  y: number;
}

const getAlphabet = (language: Language): string[] => {
  if (language === "sv") return "ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ".split("");
  if (language === "en") return "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  return "АБВГДЂЕЖЗИЈКЛЉМНЊОПРСТЋУФХЦЧЏШ".split("");
};

const ToddlerDragDrop = ({ word, guessedLetters, onGuess, language, gameOver }: ToddlerDragDropProps) => {
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [shakeLetters, setShakeLetters] = useState<Set<string>>(new Set());
  const slotRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const containerRef = useRef<HTMLDivElement>(null);
  const { playCorrectSound } = useLetterSounds();

  const alphabet = getAlphabet(language);
  const allGuessed = word.split("").every(l => guessedLetters.has(l));

  // Global pointer move/up while dragging (attached to window for reliable tracking)
  useEffect(() => {
    if (!dragState) return;

    const handleMove = (e: PointerEvent) => {
      e.preventDefault();
      setDragState(prev => prev ? { ...prev, x: e.clientX, y: e.clientY } : null);
    };

    const handleUp = (e: PointerEvent) => {
      e.preventDefault();
      // Check drop target
      let matched = false;

      slotRefs.current.forEach((slotEl, slotIndex) => {
        const slotRect = slotEl.getBoundingClientRect();
        const slotLetter = word[slotIndex];

        if (slotLetter === dragState.letter && !guessedLetters.has(slotLetter)) {
          const expand = 24;
          if (
            e.clientX >= slotRect.left - expand &&
            e.clientX <= slotRect.right + expand &&
            e.clientY >= slotRect.top - expand &&
            e.clientY <= slotRect.bottom + expand
          ) {
            matched = true;
          }
        }
      });

      if (matched) {
        playCorrectSound();
        onGuess(dragState.letter);
      } else {
        setShakeLetters(prev => new Set([...prev, dragState.letter]));
        setTimeout(() => {
          setShakeLetters(prev => {
            const next = new Set(prev);
            next.delete(dragState!.letter);
            return next;
          });
        }, 500);
      }

      setDragState(null);
    };

    window.addEventListener("pointermove", handleMove, { passive: false });
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", () => setDragState(null));

    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", () => setDragState(null));
    };
  }, [dragState, word, guessedLetters, onGuess, playCorrectSound]);

  const handlePointerDown = useCallback((e: React.PointerEvent, letter: string) => {
    if (guessedLetters.has(letter) || gameOver) return;
    e.preventDefault();
    e.stopPropagation();
    setDragState({ letter, x: e.clientX, y: e.clientY });
  }, [guessedLetters, gameOver]);

  return (
    <div ref={containerRef} className="flex flex-col items-center gap-4 sm:gap-6 w-full touch-none select-none">
      {/* Word Slots */}
      <div className="flex gap-2 sm:gap-3 justify-center flex-wrap px-4">
        {word.split("").map((letter, index) => {
          const isRevealed = guessedLetters.has(letter);
          const isHighlighted = dragState?.letter === letter && !isRevealed;

          return (
            <motion.div
              key={index}
              ref={(el) => { if (el) slotRefs.current.set(index, el); }}
              className={`
                w-10 h-12 sm:w-12 sm:h-14 md:w-14 md:h-16
                flex items-center justify-center
                rounded-xl sm:rounded-2xl
                border-3 sm:border-4
                transition-all duration-200
                ${isRevealed
                  ? "bg-gradient-to-br from-success/20 to-emerald-100 border-success shadow-lg shadow-success/20"
                  : isHighlighted
                    ? "bg-primary/10 border-primary border-dashed shadow-lg shadow-primary/20 scale-110"
                    : "bg-white/80 border-primary/30 shadow-md"
                }
              `}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
            >
              <AnimatePresence mode="wait">
                {isRevealed && (
                  <motion.span
                    key={`revealed-${letter}`}
                    className="text-xl sm:text-2xl md:text-3xl font-bold text-success"
                    initial={{ scale: 0, rotate: -20 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 400, damping: 12 }}
                  >
                    {letter}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {/* Instruction */}
      <p className="text-xs sm:text-sm text-muted-foreground font-medium text-center">
        {language === "sv"
          ? "Håll inne och dra bokstaven till rätt ruta! 👆"
          : language === "en"
            ? "Hold and drag the letter to the right box! 👆"
            : "Држи и превуци слово на право место! 👆"}
      </p>

      {/* Full keyboard */}
      {!allGuessed && (
        <div className="flex flex-col items-center gap-1.5 sm:gap-2 px-2 w-full max-w-md">
          {(() => {
            const perRow = language === "sr" ? 8 : 7;
            const rows: string[][] = [];
            for (let i = 0; i < alphabet.length; i += perRow) {
              rows.push(alphabet.slice(i, i + perRow));
            }
            return rows.map((row, rowIndex) => (
              <div key={rowIndex} className="flex gap-1 sm:gap-1.5 justify-center">
                {row.map((letter) => {
                  const isGuessed = guessedLetters.has(letter);
                  const isInWord = word.includes(letter);
                  const isBeingDragged = dragState?.letter === letter;
                  const isShaking = shakeLetters.has(letter);

                  return (
                    <motion.div
                      key={letter}
                      onPointerDown={(e) => handlePointerDown(e, letter)}
                      className={`
                        w-9 h-9 sm:w-11 sm:h-11 md:w-12 md:h-12
                        rounded-full font-bold text-sm sm:text-base md:text-lg
                        shadow-md border-2
                        flex items-center justify-center
                        transition-colors duration-200
                        ${isGuessed && isInWord
                          ? "bg-success/20 text-success border-success/40 opacity-50"
                          : isGuessed
                            ? "bg-muted/40 text-muted-foreground/40 border-muted/30 opacity-30"
                            : isBeingDragged
                              ? "bg-primary/20 text-primary/40 border-primary/30"
                              : "bg-white hover:bg-primary/5 text-foreground border-border hover:border-primary/50 cursor-grab"
                        }
                      `}
                      animate={
                        isShaking
                          ? { x: [0, -8, 8, -8, 8, 0] }
                          : {}
                      }
                      transition={isShaking ? { duration: 0.4 } : {}}
                    >
                      {letter}
                    </motion.div>
                  );
                })}
              </div>
            ));
          })()}
        </div>
      )}

      {/* Celebration */}
      {allGuessed && !gameOver && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <span className="text-4xl">🎉</span>
          <p className="text-lg font-bold text-success mt-1">
            {language === "sv" ? "Bra jobbat!" : language === "en" ? "Well done!" : "Браво!"}
          </p>
        </motion.div>
      )}

      {/* Floating drag ghost - follows pointer */}
      {dragState && (
        <div
          className="fixed pointer-events-none z-[9999]"
          style={{
            left: dragState.x,
            top: dragState.y,
            transform: "translate(-50%, -50%)",
          }}
        >
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-primary to-accent text-white font-bold text-2xl sm:text-3xl flex items-center justify-center shadow-2xl border-2 border-primary scale-110">
            {dragState.letter}
          </div>
        </div>
      )}
    </div>
  );
};

export default ToddlerDragDrop;
