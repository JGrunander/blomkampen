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
  letterSize?: 1 | 2 | 3 | 4 | 5;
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

const ToddlerDragDrop = ({ word, guessedLetters, onGuess, language, gameOver, letterSize = 1 }: ToddlerDragDropProps) => {
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [filledSlots, setFilledSlots] = useState<Set<number>>(new Set());
  const [shakeLetters, setShakeLetters] = useState<Set<string>>(new Set());
  const slotRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const containerRef = useRef<HTMLDivElement>(null);
  const { playCorrectSound } = useLetterSounds();

  const alphabet = getAlphabet(language);

  // Reset filled slots when word changes
  useEffect(() => {
    setFilledSlots(new Set());
  }, [word]);

  // Sync: if guessedLetters already has a letter, mark all its slots as filled
  useEffect(() => {
    const newFilled = new Set(filledSlots);
    word.split("").forEach((letter, i) => {
      if (guessedLetters.has(letter)) newFilled.add(i);
    });
    if (newFilled.size !== filledSlots.size) setFilledSlots(newFilled);
  }, [guessedLetters, word]);

  const isSlotFilled = (index: number) => filledSlots.has(index);

  const allSlotsFilled = word.split("").every((_, i) => filledSlots.has(i));

  const sizeMap = {
    1: { key: "w-9 h-9 sm:w-11 sm:h-11", text: "text-sm sm:text-base", ghost: "w-12 h-12 text-xl", slot: "w-10 h-12 sm:w-12 sm:h-14", slotText: "text-xl sm:text-2xl" },
    2: { key: "w-11 h-11 sm:w-13 sm:h-13", text: "text-base sm:text-lg", ghost: "w-14 h-14 text-2xl", slot: "w-12 h-14 sm:w-14 sm:h-16", slotText: "text-2xl sm:text-3xl" },
    3: { key: "w-13 h-13 sm:w-16 sm:h-16", text: "text-lg sm:text-xl", ghost: "w-16 h-16 text-3xl", slot: "w-14 h-16 sm:w-16 sm:h-18", slotText: "text-3xl sm:text-4xl" },
    4: { key: "w-16 h-16 sm:w-20 sm:h-20", text: "text-xl sm:text-2xl", ghost: "w-20 h-20 text-4xl", slot: "w-16 h-18 sm:w-20 sm:h-22", slotText: "text-4xl sm:text-5xl" },
    5: { key: "w-20 h-20 sm:w-24 sm:h-24", text: "text-2xl sm:text-3xl", ghost: "w-24 h-24 text-5xl", slot: "w-20 h-22 sm:w-24 sm:h-26", slotText: "text-5xl sm:text-6xl" },
  };
  const sizes = sizeMap[letterSize];

  // Global pointer move/up while dragging
  useEffect(() => {
    if (!dragState) return;

    const handleMove = (e: PointerEvent) => {
      e.preventDefault();
      setDragState(prev => prev ? { ...prev, x: e.clientX, y: e.clientY } : null);
    };

    const handleUp = (e: PointerEvent) => {
      e.preventDefault();
      let matchedSlotIndex = -1;

      // Find the first unfilled slot that matches the letter
      slotRefs.current.forEach((slotEl, slotIndex) => {
        if (matchedSlotIndex >= 0) return; // Only match one slot
        if (isSlotFilled(slotIndex)) return; // Skip already filled
        const slotLetter = word[slotIndex];

        if (slotLetter === dragState.letter) {
          const slotRect = slotEl.getBoundingClientRect();
          const expand = 24;
          if (
            e.clientX >= slotRect.left - expand &&
            e.clientX <= slotRect.right + expand &&
            e.clientY >= slotRect.top - expand &&
            e.clientY <= slotRect.bottom + expand
          ) {
            matchedSlotIndex = slotIndex;
          }
        }
      });

      if (matchedSlotIndex >= 0) {
        playCorrectSound();
        const newFilled = new Set(filledSlots);
        newFilled.add(matchedSlotIndex);
        setFilledSlots(newFilled);

        // Check if ALL slots for this letter are now filled → call onGuess
        const letterChar = dragState.letter;
        const allLetterSlotsFilled = word.split("").every((ch, i) => {
          if (ch !== letterChar) return true;
          return newFilled.has(i);
        });
        if (allLetterSlotsFilled) {
          onGuess(letterChar);
        }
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

    const handleCancel = () => setDragState(null);

    window.addEventListener("pointermove", handleMove, { passive: false });
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleCancel);

    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleCancel);
    };
  }, [dragState, word, filledSlots, onGuess, playCorrectSound]);

  const handlePointerDown = useCallback((e: React.PointerEvent, letter: string) => {
    if (gameOver) return;
    // Check if there are unfilled slots for this letter
    const hasUnfilledSlot = word.split("").some((ch, i) => ch === letter && !filledSlots.has(i));
    if (!hasUnfilledSlot) return;
    e.preventDefault();
    e.stopPropagation();
    setDragState({ letter, x: e.clientX, y: e.clientY });
  }, [gameOver, word, filledSlots]);

  return (
    <div ref={containerRef} className="flex flex-col items-center gap-4 sm:gap-6 w-full touch-none select-none">
      {/* Word Slots */}
      <div className="flex gap-2 sm:gap-3 justify-center flex-wrap px-4">
        {word.split("").map((letter, index) => {
          const isFilled = isSlotFilled(index);
          const isHighlighted = dragState?.letter === letter && !isFilled;

          return (
            <motion.div
              key={index}
              ref={(el) => { if (el) slotRefs.current.set(index, el); }}
              className={`
                ${sizes.slot}
                flex items-center justify-center
                rounded-xl sm:rounded-2xl
                border-3 sm:border-4
                transition-all duration-200
                ${isFilled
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
                {isFilled && (
                  <motion.span
                    key={`filled-${index}`}
                    className={`${sizes.slotText} font-bold text-success`}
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

      {/* Full keyboard layout */}
      {!allSlotsFilled && (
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
                  // Check if this letter has any unfilled slots
                  const hasUnfilledSlot = word.split("").some((ch, i) => ch === letter && !filledSlots.has(i));
                  const isInWord = word.includes(letter);
                  const allSlotsForLetterFilled = isInWord && !hasUnfilledSlot;
                  const isBeingDragged = dragState?.letter === letter;
                  const isShaking = shakeLetters.has(letter);

                  return (
                    <motion.div
                      key={letter}
                      onPointerDown={(e) => handlePointerDown(e, letter)}
                      className={`
                        ${sizes.key}
                        rounded-full font-bold ${sizes.text}
                        shadow-md border-2
                        flex items-center justify-center
                        transition-colors duration-200
                        ${allSlotsForLetterFilled
                          ? "bg-success/20 text-success border-success/40 opacity-50"
                          : !isInWord
                            ? "bg-muted/20 text-muted-foreground/40 border-muted/20 opacity-40"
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
      {allSlotsFilled && !gameOver && (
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

      {/* Floating drag ghost */}
      {dragState && (
        <div
          className="fixed pointer-events-none z-[9999]"
          style={{
            left: dragState.x,
            top: dragState.y,
            transform: "translate(-50%, -50%)",
          }}
        >
          <div className={`${sizes.ghost} rounded-full bg-gradient-to-br from-primary to-accent text-white font-bold flex items-center justify-center shadow-2xl border-2 border-primary scale-110`}>
            {dragState.letter}
          </div>
        </div>
      )}
    </div>
  );
};

export default ToddlerDragDrop;
