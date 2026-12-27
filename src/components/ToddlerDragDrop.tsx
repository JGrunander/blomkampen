import {gameText} from '@/content/gameLocale';
import KeyboardLayoutToggle from './KeyboardLayoutToggle';
import type { ReactNode } from 'react';
import { createPortal } from "react-dom";
import { useState, useRef, useCallback, useEffect, useLayoutEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import CircularArrowsSvg from "./CircularArrowsSvg";
import { Language } from "./LanguageSelector";
import { useLetterSounds } from "@/hooks/useLetterSounds";
import type { LetterSize, RowCount, KeyboardLayout } from "./Keyboard";

interface ToddlerDragDropProps {
  newWordControl?: ReactNode;
  alphabetRound?: boolean;
  answerTarget?: HTMLElement | null;
  word: string;
  guessedLetters: Set<string>;
  onGuess: (letter: string) => void;
  onWrongDrop?: () => void;
  language: Language;
  /** The label of the layout button follows the menu language. */
  uiLanguage?: Language;
  gameOver: boolean;
  letterSize: LetterSize;
  rowCount: RowCount;
  onRowCountChange: (count: RowCount) => void;
  userSetRowCount: boolean;
  showSignToggle?: boolean;
  onSignToggle?: () => void;
  onBackToModePicker?: () => void;
  /** Heading kept together with the answer box when it is not in the tablet host. */
  answerHeading?: React.ReactNode;
}

interface DragState {
  letter: string;
  x: number;
  y: number;
  fontSize?: number;
}

// All keyboard layouts (identical to Keyboard.tsx)
const swedishAlpha3 = [["A","B","C","D","E","F","G","H","I","J"],["K","L","M","N","O","P","Q","R","S"],["T","U","V","W","X","Y","Z","Å","Ä","Ö"]];
const swedishAlpha4 = [["A","B","C","D","E","F","G","H"],["I","J","K","L","M","N","O"],["P","Q","R","S","T","U","V"],["W","X","Y","Z","Å","Ä","Ö"]];
const swedishAlpha5 = [["A","B","C","D","E","F"],["G","H","I","J","K","L"],["M","N","O","P","Q","R"],["S","T","U","V","W","X"],["Y","Z","Å","Ä","Ö"]];
const swedishAlpha6 = [["A","B","C","D","E"],["F","G","H","I","J"],["K","L","M","N","O"],["P","Q","R","S","T"],["U","V","W","X","Y"],["Z","Å","Ä","Ö"]];
const englishAlpha3 = [["A","B","C","D","E","F","G","H","I"],["J","K","L","M","N","O","P","Q","R"],["S","T","U","V","W","X","Y","Z"]];
const englishAlpha4 = [["A","B","C","D","E","F","G"],["H","I","J","K","L","M","N"],["O","P","Q","R","S","T"],["U","V","W","X","Y","Z"]];
const englishAlpha5 = [["A","B","C","D","E","F"],["G","H","I","J","K","L"],["M","N","O","P","Q","R"],["S","T","U","V","W"],["X","Y","Z"]];
const englishAlpha6 = [["A","B","C","D","E"],["F","G","H","I","J"],["K","L","M","N","O"],["P","Q","R","S","T"],["U","V","W","X","Y"],["Z"]];
const serbianAlpha3 = [["А","Б","В","Г","Д","Ђ","Е","Ж","З","И"],["Ј","К","Л","Љ","М","Н","Њ","О","П","Р"],["С","Т","Ћ","У","Ф","Х","Ц","Ч","Џ","Ш"]];
const serbianAlpha4 = [["А","Б","В","Г","Д","Ђ","Е","Ж"],["З","И","Ј","К","Л","Љ","М","Н"],["Њ","О","П","Р","С","Т","Ћ","У"],["Ф","Х","Ц","Ч","Џ","Ш"]];
const serbianAlpha5 = [["А","Б","В","Г","Д","Ђ"],["Е","Ж","З","И","Ј","К"],["Л","Љ","М","Н","Њ","О"],["П","Р","С","Т","Ћ","У"],["Ф","Х","Ц","Ч","Џ","Ш"]];
const serbianAlpha6 = [["А","Б","В","Г","Д"],["Ђ","Е","Ж","З","И"],["Ј","К","Л","Љ","М"],["Н","Њ","О","П","Р"],["С","Т","Ћ","У","Ф"],["Х","Ц","Ч","Џ","Ш"]];
const swedishQwerty = [["Q","W","E","R","T","Y","U","I","O","P","Å"],["A","S","D","F","G","H","J","K","L","Ö","Ä"],["Z","X","C","V","B","N","M"]];
const englishQwerty = [["Q","W","E","R","T","Y","U","I","O","P"],["A","S","D","F","G","H","J","K","L"],["Z","X","C","V","B","N","M"]];
const serbianQwerty = [["Љ","Њ","Е","Р","Т","З","У","И","О","П","Ш"],["А","С","Д","Ф","Г","Х","Ј","К","Л","Ч","Ћ"],["Џ","Ц","В","Б","Н","М","Ђ","Ж"]];

const sizeClasses = {
  1: { button: "w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12 lg:w-14 lg:h-14", text: "text-base sm:text-lg md:text-xl lg:text-2xl", buttonQwerty: "w-[30px] h-[38px] sm:w-9 sm:h-10 md:w-11 md:h-12 lg:w-14 lg:h-14", textQwerty: "text-sm sm:text-base md:text-lg lg:text-xl", ghost: "w-14 h-14 text-2xl", slot: "w-10 h-12 sm:w-12 sm:h-14", slotText: "text-xl sm:text-2xl" },
  2: { button: "w-11 h-11 sm:w-12 sm:h-12 md:w-14 md:h-14 lg:w-16 lg:h-16", text: "text-lg sm:text-xl md:text-2xl lg:text-3xl", buttonQwerty: "w-[34px] h-[42px] sm:w-10 sm:h-11 md:w-12 md:h-13 lg:w-16 lg:h-16", textQwerty: "text-base sm:text-lg md:text-xl lg:text-2xl", ghost: "w-16 h-16 text-3xl", slot: "w-12 h-14 sm:w-14 sm:h-16", slotText: "text-2xl sm:text-3xl" },
  3: { button: "w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 lg:w-18 lg:h-18", text: "text-xl sm:text-2xl md:text-3xl lg:text-4xl", buttonQwerty: "w-[38px] h-[46px] sm:w-11 sm:h-12 md:w-14 md:h-14 lg:w-18 lg:h-18", textQwerty: "text-lg sm:text-xl md:text-2xl lg:text-3xl", ghost: "w-18 h-18 text-4xl", slot: "w-14 h-16 sm:w-16 sm:h-18", slotText: "text-3xl sm:text-4xl" },
  4: { button: "w-14 h-14 sm:w-16 sm:h-16 md:w-18 md:h-18 lg:w-20 lg:h-20", text: "text-2xl sm:text-3xl md:text-4xl lg:text-5xl", buttonQwerty: "w-[42px] h-[50px] sm:w-12 sm:h-14 md:w-16 md:h-16 lg:w-20 lg:h-20", textQwerty: "text-xl sm:text-2xl md:text-3xl lg:text-4xl", ghost: "w-20 h-20 text-5xl", slot: "w-16 h-18 sm:w-20 sm:h-22", slotText: "text-4xl sm:text-5xl" },
  5: { button: "w-16 h-16 sm:w-18 sm:h-18 md:w-20 md:h-20 lg:w-24 lg:h-24", text: "text-3xl sm:text-4xl md:text-5xl lg:text-6xl", buttonQwerty: "w-[46px] h-[54px] sm:w-14 sm:h-16 md:w-18 md:h-18 lg:w-24 lg:h-24", textQwerty: "text-2xl sm:text-3xl md:text-4xl lg:text-5xl", ghost: "w-24 h-24 text-6xl", slot: "w-20 h-22 sm:w-24 sm:h-26", slotText: "text-5xl sm:text-6xl" },
};

const ToddlerDragDrop = ({ newWordControl, alphabetRound = false, answerTarget, answerHeading, word, guessedLetters, onGuess, onWrongDrop, language, uiLanguage = language, gameOver, letterSize, rowCount, onRowCountChange, userSetRowCount, showSignToggle, onSignToggle, onBackToModePicker }: ToddlerDragDropProps) => {
  const [layout, setLayout] = useState<KeyboardLayout>("alphabetical");
  const [dragState, setDragState] = useState<DragState | null>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const activePointer = useRef<number | null>(null);
  const [overSlot, setOverSlot] = useState(false);
  const [filledSlots, setFilledSlots] = useState<Set<number>>(new Set());
  const [shakeLetters, setShakeLetters] = useState<Set<string>>(new Set());
  const slotRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const keyboardRef = useRef<HTMLDivElement>(null);
  const { playCorrectSound } = useLetterSounds();

  // Reset filled slots and active drag when word changes.
  useEffect(() => { setFilledSlots(new Set()); activePointer.current = null; setDragState(null); }, [word]);
  useEffect(() => { if (gameOver) { activePointer.current = null; setDragState(null); } }, [gameOver]);

  // Sync with guessedLetters
  useEffect(() => {
    const newFilled = new Set(filledSlots);
    word.split("").forEach((letter, i) => {
      if (guessedLetters.has(letter)) newFilled.add(i);
    });
    if (newFilled.size !== filledSlots.size) setFilledSlots(newFilled);
  }, [guessedLetters, word]);

  useEffect(() => { if (!dragState) setOverSlot(false); }, [dragState]);

  const hideWrongKeys = alphabetRound || showSignToggle;
  const allSlotsFilled = word.split("").every((_, i) => filledSlots.has(i));

  // Auto-adjust rows (same as Keyboard)
  useLayoutEffect(() => {
    const checkOverflow = () => {
      if (!keyboardRef.current || layout !== "alphabetical" || userSetRowCount) return;
      if (keyboardRef.current.scrollWidth > keyboardRef.current.clientWidth && rowCount === 3) {
        onRowCountChange(4);
      }
    };
    checkOverflow();
    let raf = requestAnimationFrame(checkOverflow);
    const onResize = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(checkOverflow); };
    window.addEventListener("resize", onResize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", onResize); };
  }, [layout, language, rowCount, userSetRowCount, onRowCountChange]);

  const getRows = () => {
    if (language === "sr") {
      if (layout === "qwerty") return serbianQwerty;
      if (rowCount === 6) return serbianAlpha6;
      if (rowCount === 5) return serbianAlpha5;
      if (rowCount === 4) return serbianAlpha4;
      return serbianAlpha3;
    }
    if (layout === "qwerty") return language === "sv" ? swedishQwerty : englishQwerty;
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

  const rows = getRows().map(row => [...row]);
  const isQwerty = layout === "qwerty";
  const hasLongRows = rows.some(row => row.length > 9);
  const sizes = sizeClasses[letterSize];

  // Drag handling via global listeners
  useEffect(() => {
    if (!dragState || gameOver) return;
    const handleMove = (e: PointerEvent) => {
      if (e.pointerId !== activePointer.current) return;
      e.preventDefault();
      if (ghostRef.current) {
        ghostRef.current.style.left = `${e.clientX}px`;
        ghostRef.current.style.top = `${e.clientY}px`;
      }
      // Same edges as the release below, so the target lights up exactly where a drop counts.
      if (alphabetRound) setOverSlot([...slotRefs.current.values()].some(el => {
        const r = el.getBoundingClientRect();
        return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      }));
    };
    const handleUp = (e: PointerEvent) => {
      if (e.pointerId !== activePointer.current) return;
      activePointer.current = null;
      e.preventDefault();
      let matchedSlotIndex = -1;

      slotRefs.current.forEach((slotEl, slotIndex) => {
        if (matchedSlotIndex >= 0 || filledSlots.has(slotIndex)) return;
        if (word[slotIndex] !== dragState.letter) return;
        const r = slotEl.getBoundingClientRect();
        const expand = 0;
        const ghostY = e.clientY;
        if (e.clientX >= r.left - expand && e.clientX <= r.right + expand && ghostY >= r.top - expand && ghostY <= r.bottom + expand) {
          matchedSlotIndex = slotIndex;
        }
      });

      if (matchedSlotIndex >= 0) {
        playCorrectSound();
        const newFilled = new Set(filledSlots);
        newFilled.add(matchedSlotIndex);
        setFilledSlots(newFilled);
        // Call onGuess only when ALL slots for this letter are filled
        const ch = dragState.letter;
        if (word.split("").every((c, i) => c !== ch || newFilled.has(i))) {
          onGuess(ch);
        }
      } else {
        const droppedOnSlot = [...slotRefs.current.values()].some(el => { const r = el.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; });
        if (droppedOnSlot) {
          if (hideWrongKeys && !word.includes(dragState.letter)) onGuess(dragState.letter);
          else if (onWrongDrop) onWrongDrop();
          else if (!word.includes(dragState.letter)) onGuess(dragState.letter);
        }
        setShakeLetters(prev => new Set([...prev, dragState.letter]));
        setTimeout(() => setShakeLetters(prev => { const n = new Set(prev); n.delete(dragState!.letter); return n; }), 500);
      }
      setDragState(null);
    };
    const handleCancel = (e: PointerEvent) => { if (e.pointerId === activePointer.current) { activePointer.current = null; setDragState(null); } };
    window.addEventListener("pointermove", handleMove, { passive: false });
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleCancel);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleCancel);
    };
  }, [dragState, word, filledSlots, onGuess, onWrongDrop, gameOver, playCorrectSound, hideWrongKeys, alphabetRound]);

  const handlePointerDown = useCallback((e: React.PointerEvent, letter: string) => {
    if (gameOver || activePointer.current !== null || !e.isPrimary || e.button !== 0) return;
    const hasUnfilledSlot = word.split("").some((ch, i) => ch === letter && !filledSlots.has(i));
    if (!hasUnfilledSlot && (word.includes(letter) || guessedLetters.has(letter))) return;
    e.preventDefault();
    e.stopPropagation();
    activePointer.current = e.pointerId;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    if (!alphabetRound) { setDragState({ letter, x: e.clientX, y: e.clientY }); return; }
    // Pick up the letter much larger than on the key, so a finger does not hide it.
    const key = e.currentTarget as HTMLElement;
    const scale = key.offsetWidth > 0 ? key.getBoundingClientRect().width / key.offsetWidth : 1;
    const size = Number.parseFloat(getComputedStyle(key).fontSize) || 24;
    // A finger covers much of the letter, a mouse pointer does not (owner decision 26 December).
    const share = e.pointerType === "mouse" ? 0.75 : 1;
    setDragState({ letter, x: e.clientX, y: e.clientY, fontSize: Math.min(158, Math.max(99, size * scale * 2.81)) * share });
  }, [gameOver, word, filledSlots, guessedLetters, alphabetRound]);

  const getButtonStyle = (letter: string) => {
    const hasUnfilled = word.split("").some((ch, i) => ch === letter && !filledSlots.has(i));
    const isInWord = word.includes(letter);
    const allFilled = isInWord && !hasUnfilled;

    if (!isInWord && guessedLetters.has(letter)) return hideWrongKeys
      ? "invisible"
      : "bg-muted text-muted-foreground opacity-40 border border-border cursor-not-allowed";
    if (allFilled) {
      return "bg-gradient-to-br from-success via-success/90 to-emerald-400 text-white shadow-lg shadow-success/30 border border-success/50 ring-2 ring-success/20";
    }
    // Only the letter follows the finger; its key stays, empty, until the letter is released.
    if (alphabetRound && dragState?.letter === letter) return "bg-white/90 !text-transparent border border-primary/20 shadow-lg";
    if (dragState?.letter === letter) {
      return "bg-primary/20 text-primary/40 border border-primary/30";
    }
    return "bg-white/90 hover:bg-gradient-to-br hover:from-primary hover:to-accent text-foreground hover:text-white shadow-lg hover:shadow-xl border border-primary/20 hover:border-transparent backdrop-blur-sm cursor-grab";
  };

  const toggleLayout = () => setLayout(prev => prev === "alphabetical" ? "qwerty" : "alphabetical");

  let cumulativeIndex = 0;

  // Render the actual pointer-hit-tested slot in the tablet answer host.
  // Never clone a second target: the same DOM refs drive drag and release.
  const wordSlots=(
      <div data-sign-round-answer="" className="flex gap-2 sm:gap-3 justify-center flex-wrap px-4">
        {word.split("").map((letter, index) => {
          const isFilled = filledSlots.has(index);
          const isHighlighted = !!dragState && !isFilled && (alphabetRound || dragState.letter === letter);
          const isRevealed = !!answerTarget && gameOver && !isFilled;
          return (
            <motion.div
              key={index}
              data-sign-drop-slot={alphabetRound || undefined}
              data-filled={isFilled || undefined}
              data-highlighted={isHighlighted || undefined}
              data-over={(alphabetRound && isHighlighted && overSlot) || undefined}
              data-revealed={isRevealed || undefined}
              ref={(el) => { if (el) slotRefs.current.set(index, el); else slotRefs.current.delete(index); }}
              className={alphabetRound ? "sign-drop-target" : `
                w-10 h-12 sm:w-12 sm:h-14 md:w-14 md:h-16
                flex items-center justify-center
                rounded-xl sm:rounded-2xl border-3 sm:border-4
                transition-all duration-200
                ${isFilled
                  ? "bg-gradient-to-br from-success/20 to-emerald-100 border-success shadow-lg shadow-success/20"
                  : isHighlighted
                    ? "bg-primary/10 border-primary border-dashed shadow-lg shadow-primary/20 scale-110"
                    : "bg-white/80 border-primary/30 shadow-md"
                }
              `}
              initial={answerTarget ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
            >
              <AnimatePresence mode="wait">
                {(isFilled || isRevealed) && (
                  <motion.span
                    key={`filled-${index}`}
                    className={`text-xl sm:text-2xl md:text-3xl font-bold ${isRevealed ? 'text-destructive' : 'text-success'}`}
                    initial={{ scale: 0, rotate: -20 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 400, damping: 12 }}
                  >
                    {letter}
                  </motion.span>
                )}
              </AnimatePresence>
              {alphabetRound && !isFilled && !isRevealed && <span aria-hidden="true" className="sign-drop-placeholder">?</span>}
            </motion.div>
          );
        })}
      </div>
  );
  return (
    <div translate="no" data-drag-keyboard="" data-letter-size={letterSize} className={`relative flex flex-col items-center gap-4 sm:gap-6 w-full touch-none select-none ${dragState ? 'cursor-none' : ''}`}
         style={dragState ? { cursor: 'none' } : undefined}>
      {answerTarget ? createPortal(wordSlots,answerTarget)
        : answerHeading ? <div className="sign-answer-group">{answerHeading}{wordSlots}</div> : wordSlots}

      {/* Keyboard - identical layout to Keyboard.tsx */}
      {(!allSlotsFilled || newWordControl) && (
        <div className="relative w-full">
          <motion.div
            className={`flex flex-col items-center px-1 sm:px-3 py-2 sm:py-3 bg-gradient-to-b from-muted/30 to-muted/10 rounded-xl sm:rounded-3xl backdrop-blur-sm w-full ${alphabetRound ? "-mt-2 sm:-mt-3" : "-mt-4 gap-1 sm:gap-1.5 md:gap-2"}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {/* Layout toggle + Sign toggle */}
            <div className={`${newWordControl ? "main-keyboard-controls drag-keyboard-controls " : ""}flex max-w-full items-center justify-center gap-1.5 ${alphabetRound ? "" : "mb-0.5 sm:mb-2"}`}>
              <KeyboardLayoutToggle language={uiLanguage} layout={layout} onToggle={toggleLayout} />
              {newWordControl}
              {onBackToModePicker && (
                <motion.button
                  type="button"
                  data-round-back
                  onClick={onBackToModePicker}
                  className="p-1.5 sm:p-2 rounded-full text-white shadow-md hover:shadow-lg transition-all"
                  style={{ background: '#FF6B6B' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#e05555'}
                  onMouseLeave={e => e.currentTarget.style.background = '#FF6B6B'}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  title={gameText(language, "Tillbaka", "Back", "Назад")}
                >
                  <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={3} />
                </motion.button>
              )}
              {showSignToggle && onSignToggle && (
                <motion.button
                  onClick={onSignToggle}
                  className="relative flex items-center justify-center w-[116px] h-[116px] sm:w-[132px] sm:h-[132px] bg-transparent transition-all overflow-visible"
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}>
                    <CircularArrowsSvg className="absolute inset-0 w-full h-full text-foreground pointer-events-none" />
                    <span className="relative z-10 text-[8px] sm:text-[9px] font-bold text-white leading-tight text-center -mt-1">⌨️<br/>Tangentbord</span>
                </motion.button>
              )}
            </div>

            {(!allSlotsFilled || answerTarget) && (
              <div
                ref={keyboardRef}
                aria-hidden={allSlotsFilled || undefined}
                data-drag-keys="" style={{ "--row-length": Math.max(1, ...rows.map(row => row.length)) } as React.CSSProperties}
                className={`flex flex-col gap-1 sm:gap-1.5 md:gap-2 items-center ${allSlotsFilled ? "invisible pointer-events-none " : ""}${alphabetRound ? "!pt-4 sm:!pt-6 " : ""}${
                  isQwerty && hasLongRows ? "max-w-[320px] sm:max-w-md md:max-w-lg" : "max-w-[340px] sm:max-w-md md:max-w-lg"
                }`}
              >
                {rows.map((row, rowIndex) => {
                  const startIndex = cumulativeIndex;
                  cumulativeIndex += row.length;
                  return (
                    <div key={rowIndex} className={`flex ${isQwerty && hasLongRows ? "gap-[3px] sm:gap-1.5" : "gap-1.5 sm:gap-2"} md:gap-2.5 justify-center`}>
                      {row.map((letter, index) => {
                        const isShaking = shakeLetters.has(letter);
                        return (
                          <motion.div
                            key={letter}
                            onPointerDown={(e) => handlePointerDown(e, letter)}
                            className={`
                              ${isQwerty && hasLongRows
                                ? `${sizes.buttonQwerty} ${sizes.textQwerty}`
                                : `${sizes.button} ${sizes.text}`
                              }
                              rounded-lg sm:rounded-xl md:rounded-2xl font-bold
                              transition-all duration-300 ease-out
                              flex items-center justify-center
                              ${getButtonStyle(letter)}
                              ${gameOver ? "cursor-not-allowed" : ""}
                            `}
                            initial={{ opacity: 0, scale: 0.5, rotate: -10 }}
                            animate={isShaking ? { opacity: 1, scale: 1, rotate: 0, x: [0, -8, 8, -8, 8, 0] } : { opacity: 1, scale: 1, rotate: 0 }}
                            transition={isShaking ? { duration: 0.4 } : { delay: (startIndex + index) * 0.02, type: "spring", stiffness: 400, damping: 15 }}
                          >
                            {letter}
                          </motion.div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        </div>
      )}

      {/* Celebration */}
      {allSlotsFilled && !gameOver && (
        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className={answerTarget ? "absolute top-1/2 text-center pointer-events-none" : "text-center"}>
          <span className="text-4xl">🎉</span>
          <p className="text-lg font-bold text-success mt-1">
            {gameText(language, "Bra jobbat!", "Well done!", "Браво!")}
          </p>
        </motion.div>
      )}

      {/* Floating drag ghost */}
      {dragState && createPortal(
        <div
          ref={ghostRef}
          className="fixed pointer-events-none z-[9999]"
          style={{ left: dragState.x, top: dragState.y, transform: "translate(-50%, -50%)", cursor: "none" }}
        >
          {alphabetRound ? <span data-sign-dragged-letter="" className="sign-dragged-letter"
            style={{ fontSize: dragState.fontSize }}>{dragState.letter}</span>
          : <div className={`${sizes.ghost} rounded-full bg-gradient-to-br from-primary to-accent text-white font-bold flex items-center justify-center shadow-2xl border-2 border-primary scale-110`}>
            {dragState.letter}
          </div>}
        </div>, document.fullscreenElement || (document as Document & { webkitFullscreenElement?: Element }).webkitFullscreenElement || document.body
      )}
    </div>
  );
};

export default ToddlerDragDrop;


