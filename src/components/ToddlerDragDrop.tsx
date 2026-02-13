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
  elementRect: DOMRect;
}

const ToddlerDragDrop = ({ word, guessedLetters, onGuess, language, gameOver }: ToddlerDragDropProps) => {
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [successSlots, setSuccessSlots] = useState<Set<number>>(new Set());
  const [shakeLetters, setShakeLetters] = useState<Set<string>>(new Set());
  const slotRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const letterRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const { playCorrectSound } = useLetterSounds();

  // Unique letters in the word that haven't been guessed yet (for keyboard)
  const wordLetters = Array.from(new Set(word.split("")));
  
  // All alphabet letters for keyboard - show only letters in the word for toddlers
  const availableLetters = wordLetters.filter(l => !guessedLetters.has(l));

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
    
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setDragState({
      letter,
      startX: e.clientX,
      startY: e.clientY,
      currentX: e.clientX,
      currentY: e.clientY,
      elementRect: rect,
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

    // Check if dragged letter overlaps any matching unguessed slot
    const dragCenterX = dragState.currentX;
    const dragCenterY = dragState.currentY;
    let matched = false;

    slotRefs.current.forEach((slotEl, slotIndex) => {
      if (matched) return;
      const slotRect = slotEl.getBoundingClientRect();
      const slotLetter = word[slotIndex];
      
      // Check if this slot matches the dragged letter and is unguessed
      if (slotLetter === dragState.letter && !guessedLetters.has(slotLetter)) {
        // Check overlap (generous hit area for toddlers)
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
          playCorrectSound();
          onGuess(dragState.letter);
        }
      }
    });

    if (!matched) {
      // Shake feedback for wrong drop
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

  const handleTap = useCallback((letter: string) => {
    // Also allow tapping - it guesses the letter directly
    if (guessedLetters.has(letter) || gameOver) return;
    playCorrectSound();
    onGuess(letter);
  }, [guessedLetters, gameOver, onGuess, playCorrectSound]);

  const dragOffset = dragState
    ? { x: dragState.currentX - dragState.startX, y: dragState.currentY - dragState.startY }
    : null;

  // Check if actively dragging (moved more than 8px)
  const isDragging = dragState && dragOffset && (Math.abs(dragOffset.x) > 8 || Math.abs(dragOffset.y) > 8);

  return (
    <div className="flex flex-col items-center gap-6 sm:gap-8 w-full touch-none">
      {/* Word Slots - drop targets */}
      <div className="flex gap-2 sm:gap-3 md:gap-4 justify-center flex-wrap px-4">
        {word.split("").map((letter, index) => {
          const isRevealed = guessedLetters.has(letter);
          const isHighlighted = dragState?.letter === letter && !isRevealed;
          
          return (
            <motion.div
              key={index}
              ref={(el) => { if (el) slotRefs.current.set(index, el); }}
              className={`
                w-12 h-14 sm:w-14 sm:h-16 md:w-16 md:h-18 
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
                    className="text-2xl sm:text-3xl md:text-4xl font-bold text-success"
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
      <p className="text-sm sm:text-base text-muted-foreground font-medium text-center">
        {language === "sv" 
          ? "Tryck eller dra bokstaven till rätt plats! 👆" 
          : language === "en" 
            ? "Tap or drag the letter to the right spot! 👆" 
            : "Додирни или превуци слово на право место! 👆"}
      </p>

      {/* Draggable Letters */}
      <div className="flex gap-3 sm:gap-4 justify-center flex-wrap px-4">
        {availableLetters.map((letter) => {
          const isBeingDragged = dragState?.letter === letter;
          const isShaking = shakeLetters.has(letter);
          
          return (
            <motion.button
              key={letter}
              ref={(el) => { if (el) letterRefs.current.set(letter, el); }}
              onPointerDown={(e) => handlePointerDown(e, letter)}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onClick={() => {
                if (!isDragging) handleTap(letter);
              }}
              className={`
                w-14 h-14 sm:w-16 sm:h-16 md:w-18 md:h-18
                rounded-2xl font-bold text-2xl sm:text-3xl md:text-4xl
                shadow-lg border-2
                transition-colors duration-200
                cursor-grab active:cursor-grabbing
                ${isBeingDragged
                  ? "bg-gradient-to-br from-primary to-accent text-white border-primary shadow-2xl z-50"
                  : "bg-white hover:bg-primary/5 text-foreground border-primary/30 hover:border-primary/50"
                }
              `}
              style={
                isBeingDragged && dragOffset
                  ? {
                      transform: `translate(${dragOffset.x}px, ${dragOffset.y}px) scale(1.15)`,
                      zIndex: 100,
                      position: "relative" as const,
                    }
                  : undefined
              }
              animate={
                isShaking
                  ? { opacity: 1, scale: 1, x: [0, -10, 10, -10, 10, 0] }
                  : { opacity: 1, scale: 1 }
              }
              transition={isShaking ? { duration: 0.4 } : { type: "spring", stiffness: 300 }}
              initial={{ opacity: 0, scale: 0.5 }}
              whileHover={!isBeingDragged ? { scale: 1.05, y: -2 } : {}}
            >
              {letter}
            </motion.button>
          );
        })}
      </div>

      {/* All letters guessed - celebration */}
      {availableLetters.length === 0 && !gameOver && (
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
