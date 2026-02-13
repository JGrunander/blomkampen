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
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
}

const getAlphabet = (language: Language): string[] => {
  if (language === "sv") return "ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ".split("");
  if (language === "en") return "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  return "АБВГДЂЕЖЗИЈКЛЉМНЊОПРСТЋУФХЦЧЏШ".split("");
};

const ToddlerDragDrop = ({ word, guessedLetters, onGuess, language, gameOver }: ToddlerDragDropProps) => {
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [successSlots, setSuccessSlots] = useState<Set<number>>(new Set());
  const [shakeLetters, setShakeLetters] = useState<Set<string>>(new Set());
  const slotRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const { playCorrectSound } = useLetterSounds();

  const alphabet = getAlphabet(language);

  // Sync successSlots with guessedLetters
  useEffect(() => {
    const newSlots = new Set<number>();
    word.split("").forEach((letter, i) => {
      if (guessedLetters.has(letter)) newSlots.add(i);
    });
    setSuccessSlots(newSlots);
  }, [guessedLetters, word]);

  const handlePointerDown = useCallback((e: React.PointerEvent, letter: string) => {
    if (guessedLetters.has(letter) || gameOver) return;
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);

    setDragState({
      letter,
      startX: e.clientX,
      startY: e.clientY,
      currentX: e.clientX,
      currentY: e.clientY,
    });
  }, [guessedLetters, gameOver]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragState) return;
    e.preventDefault();
    setDragState(prev => prev ? { ...prev, currentX: e.clientX, currentY: e.clientY } : null);
  }, [dragState]);

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    if (!dragState) return;
    e.preventDefault();

    const dragCenterX = dragState.currentX;
    const dragCenterY = dragState.currentY;
    let matched = false;

    // Check if dropped on ANY matching slot
    slotRefs.current.forEach((slotEl, slotIndex) => {
      const slotRect = slotEl.getBoundingClientRect();
      const slotLetter = word[slotIndex];

      if (slotLetter === dragState.letter && !guessedLetters.has(slotLetter)) {
        // Generous hit area for toddlers
        const expandedRect = {
          left: slotRect.left - 20,
          right: slotRect.right + 20,
          top: slotRect.top - 20,
          bottom: slotRect.bottom + 20,
        };

        if (
          dragCenterX >= expandedRect.left &&
          dragCenterX <= expandedRect.right &&
          dragCenterY >= expandedRect.top &&
          dragCenterY <= expandedRect.bottom
        ) {
          matched = true;
        }
      }
    });

    if (matched) {
      // Guessing the letter fills ALL instances of it in the word
      playCorrectSound();
      onGuess(dragState.letter);
    } else {
      // Shake feedback
      setShakeLetters(prev => new Set([...prev, dragState.letter]));
      setTimeout(() => {
        setShakeLetters(prev => {
          const next = new Set(prev);
          next.delete(dragState.letter);
          return next;
        });
      }, 500);
    }

    setDragState(null);
  }, [dragState, word, guessedLetters, onGuess, playCorrectSound]);

  const dragOffset = dragState
    ? { x: dragState.currentX - dragState.startX, y: dragState.currentY - dragState.startY }
    : null;

  const isDragging = dragState && dragOffset && (Math.abs(dragOffset.x) > 8 || Math.abs(dragOffset.y) > 8);

  const allGuessed = word.split("").every(l => guessedLetters.has(l));

  return (
    <div className="flex flex-col items-center gap-4 sm:gap-6 w-full touch-none">
      {/* Word Slots - drop targets */}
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

      {/* Instruction text */}
      <p className="text-xs sm:text-sm text-muted-foreground font-medium text-center">
        {language === "sv"
          ? "Dra bokstaven till rätt streck! 👆"
          : language === "en"
            ? "Drag the letter to the right spot! 👆"
            : "Превуци слово на право место! 👆"}
      </p>

      {/* Full keyboard layout */}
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
                    <motion.button
                      key={letter}
                      onPointerDown={(e) => handlePointerDown(e, letter)}
                      onPointerMove={handlePointerMove}
                      onPointerUp={handlePointerUp}
                      disabled={isGuessed || gameOver}
                      className={`
                        w-9 h-9 sm:w-11 sm:h-11 md:w-12 md:h-12
                        rounded-full font-bold text-sm sm:text-base md:text-lg
                        shadow-md border-2
                        transition-colors duration-200
                        cursor-grab active:cursor-grabbing
                        ${isGuessed && isInWord
                          ? "bg-success/20 text-success border-success/40 opacity-50 cursor-default"
                          : isGuessed
                            ? "bg-muted/40 text-muted-foreground/40 border-muted/30 opacity-30 cursor-default"
                            : isBeingDragged
                              ? "bg-gradient-to-br from-primary to-accent text-white border-primary shadow-2xl z-50"
                              : "bg-white hover:bg-primary/5 text-foreground border-border hover:border-primary/50"
                        }
                      `}
                      style={
                        isBeingDragged && dragOffset
                          ? {
                              transform: `translate(${dragOffset.x}px, ${dragOffset.y}px) scale(1.2)`,
                              zIndex: 100,
                              position: "relative" as const,
                            }
                          : undefined
                      }
                      animate={
                        isShaking
                          ? { opacity: 1, scale: 1, x: [0, -8, 8, -8, 8, 0] }
                          : { opacity: 1, scale: 1 }
                      }
                      transition={isShaking ? { duration: 0.4 } : { type: "spring", stiffness: 300 }}
                      initial={{ opacity: 0, scale: 0.5 }}
                    >
                      {letter}
                    </motion.button>
                  );
                })}
              </div>
            ));
          })()}
        </div>
      )}

      {/* All letters guessed - celebration */}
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
    </div>
  );
};

export default ToddlerDragDrop;
