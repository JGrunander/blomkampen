import './KeyboardLayoutToggle.css';
import {gameText} from '@/content/gameLocale';
import {ICELANDIC_ORDINARY_ACTIVATION} from '@/content/icelandicOrdinaryActivation';
import GeographyChoiceIcon from './GeographyChoiceIcon';
import CharacterInput from './CharacterInput';
import {alphabetFor} from '@/utils/gameLanguageRules';
import { useState, useEffect, useLayoutEffect, useRef, useId } from "react";
import { ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import { useSystemReducedMotion } from '@/hooks/useSystemReducedMotion';
import { useGuessFeedback } from '@/hooks/useGuessFeedback';
import CircularArrowsSvg from "./CircularArrowsSvg";
import { Language } from "./LanguageSelector";

export type KeyboardLayout = "alphabetical" | "qwerty";
export type RowCount = 3 | 4 | 5 | 6;
export type LetterSize = 1 | 2 | 3 | 4 | 5;

interface KeyboardProps {
  newWordControl?: React.ReactNode;
  /** Beginner mode: preserve alphabetic key positions, but show only these five keys. */
  visibleLetters?: ReadonlySet<string>;
  extraScriptLetters?: string[];
  guessedLetters: Set<string>;
  correctLetters: Set<string>;
  onGuess: (letter: string) => void;
  disabled: boolean;
  language: Language;
  wordInputLanguage?: typeof ICELANDIC_ORDINARY_ACTIVATION.code;
  letterSize: LetterSize;
  rowCount: RowCount;
  onRowCountChange: (count: RowCount) => void;
  userSetRowCount: boolean;
  showSignToggle?: boolean;
  onSignToggle?: () => void;
  blinkToggle?: boolean;
  geographyModePicker?: boolean;
  geographyViewMode?: "flag" | "map" | null;
  onBackToModePicker?: () => void;
}

const Keyboard = ({ newWordControl, visibleLetters, extraScriptLetters, guessedLetters, correctLetters, onGuess, disabled, language, wordInputLanguage, letterSize, rowCount, onRowCountChange, userSetRowCount, showSignToggle, onSignToggle, onBackToModePicker, geographyModePicker = false, geographyViewMode }: KeyboardProps) => {
  const usesIcelandicKeys = wordInputLanguage === ICELANDIC_ORDINARY_ACTIVATION.code;
  const geographyChoiceLabel = {fi:'Valitse lippu tai kartta',nb:'Velg flagg eller kart',da:'Vælg flag eller kort',sv:'Välj flagga eller karta',en:'Choose flag or map',sr:'Изабери заставу или карту',de:'Flagge oder Karte wählen',es:'Elegir bandera o mapa',fr:'Choisir le drapeau ou la carte','zh-Hans':'选择国旗或地图',ja:'国旗か地図を選ぶ',ko:'국기 또는 지도 선택'}[language];
  const [layout, setLayout] = useState<KeyboardLayout>("alphabetical");
  const reduceMotion = useSystemReducedMotion();
  const feedback = useGuessFeedback(language, guessedLetters, correctLetters);

  const [variants, setVariants] = useState<string | null>(null);
  const variantPanelId = useId();
  const variantPanelRef = useRef<HTMLDivElement>(null);
  const letterButtons = useRef(new Map<string, HTMLButtonElement>());
  const focusVariantsOnOpen = useRef(false);
  const focusFirstVariant = () => variantPanelRef.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
  const closeVariants = () => {
    if (variants) letterButtons.current.get(variants)?.focus();
    setVariants(null);
  };
  useLayoutEffect(() => {
    if (variants && focusVariantsOnOpen.current) focusFirstVariant();
    focusVariantsOnOpen.current = false;
  }, [variants]);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const held = useRef(false);
  const clearHold = () => { if (holdTimer.current) clearTimeout(holdTimer.current); };
  useEffect(() => { setVariants(null); clearHold(); return clearHold; }, [language, wordInputLanguage, layout, guessedLetters, disabled]);
  const accents: Record<string, Record<string,string>> = {
    fr: { A:'ÀÂÆ', C:'Ç', E:'ÉÈÊË', I:'ÎÏ', O:'ÔŒ', U:'ÙÛÜ', Y:'Ÿ' },
    es: { A:'Á', E:'É', I:'Í', O:'Ó', U:'ÚÜ' },
    de: { S:'ẞ' },
  };
  // In beginner mode the five-key whitelist also applies to QWERTY accent popovers.
  // Without this filter a visible base key could reveal extra selectable letters.
  const alternatives = (letter:string) => {
    const choices = layout === 'qwerty' && !usesIcelandicKeys ? accents[language]?.[letter] ?? '' : '';
    return visibleLetters ? Array.from(choices).filter(choice => visibleLetters.has(choice)).join('') : choices;
  };
  const keyboardRef = useRef<HTMLDivElement>(null);

  // Auto-adjust rows if keyboard overflows (only if user hasn't manually set it)
  // NOTE: useLayoutEffect avoids a delayed timeout that could race with manual row selection.
  useLayoutEffect(() => {
    const checkOverflow = () => {
      if (!keyboardRef.current) return;
      if (layout !== "alphabetical") return;
      if (userSetRowCount) return;

      const container = keyboardRef.current;
      const isOverflowing = container.scrollWidth > container.clientWidth;

      if (isOverflowing && rowCount === 3) {
        onRowCountChange(4);
      }
    };

    // Measure immediately after DOM updates and also on next frame.
    checkOverflow();
    let raf = requestAnimationFrame(checkOverflow);

    const onResize = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(checkOverflow);
    };

    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [layout, language, wordInputLanguage, rowCount, userSetRowCount, onRowCountChange]);

  // Alphabetical layout - 3 rows
  const swedishAlpha3 = [
  ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"],
  ["K", "L", "M", "N", "O", "P", "Q", "R", "S"],
  ["T", "U", "V", "W", "X", "Y", "Z", "Å", "Ä", "Ö"]];

  const swedishAlpha4 = [
  ["A", "B", "C", "D", "E", "F", "G", "H"],
  ["I", "J", "K", "L", "M", "N", "O"],
  ["P", "Q", "R", "S", "T", "U", "V"],
  ["W", "X", "Y", "Z", "Å", "Ä", "Ö"]];

  const swedishAlpha5 = [
  ["A", "B", "C", "D", "E", "F"],
  ["G", "H", "I", "J", "K", "L"],
  ["M", "N", "O", "P", "Q", "R"],
  ["S", "T", "U", "V", "W", "X"],
  ["Y", "Z", "Å", "Ä", "Ö"]];

  const swedishAlpha6 = [
  ["A", "B", "C", "D", "E"],
  ["F", "G", "H", "I", "J"],
  ["K", "L", "M", "N", "O"],
  ["P", "Q", "R", "S", "T"],
  ["U", "V", "W", "X", "Y"],
  ["Z", "Å", "Ä", "Ö"]];


  const englishAlpha3 = [
  ["A", "B", "C", "D", "E", "F", "G", "H", "I"],
  ["J", "K", "L", "M", "N", "O", "P", "Q", "R"],
  ["S", "T", "U", "V", "W", "X", "Y", "Z"]];

  const englishAlpha4 = [
  ["A", "B", "C", "D", "E", "F", "G"],
  ["H", "I", "J", "K", "L", "M", "N"],
  ["O", "P", "Q", "R", "S", "T"],
  ["U", "V", "W", "X", "Y", "Z"]];

  const englishAlpha5 = [
  ["A", "B", "C", "D", "E", "F"],
  ["G", "H", "I", "J", "K", "L"],
  ["M", "N", "O", "P", "Q", "R"],
  ["S", "T", "U", "V", "W"],
  ["X", "Y", "Z"]];

  const englishAlpha6 = [
  ["A", "B", "C", "D", "E"],
  ["F", "G", "H", "I", "J"],
  ["K", "L", "M", "N", "O"],
  ["P", "Q", "R", "S", "T"],
  ["U", "V", "W", "X", "Y"],
  ["Z"]];


  const serbianAlpha3 = [
  ["А", "Б", "В", "Г", "Д", "Ђ", "Е", "Ж", "З", "И"],
  ["Ј", "К", "Л", "Љ", "М", "Н", "Њ", "О", "П", "Р"],
  ["С", "Т", "Ћ", "У", "Ф", "Х", "Ц", "Ч", "Џ", "Ш"]];

  const serbianAlpha4 = [
  ["А", "Б", "В", "Г", "Д", "Ђ", "Е", "Ж"],
  ["З", "И", "Ј", "К", "Л", "Љ", "М", "Н"],
  ["Њ", "О", "П", "Р", "С", "Т", "Ћ", "У"],
  ["Ф", "Х", "Ц", "Ч", "Џ", "Ш"]];

  const serbianAlpha5 = [
  ["А", "Б", "В", "Г", "Д", "Ђ"],
  ["Е", "Ж", "З", "И", "Ј", "К"],
  ["Л", "Љ", "М", "Н", "Њ", "О"],
  ["П", "Р", "С", "Т", "Ћ", "У"],
  ["Ф", "Х", "Ц", "Ч", "Џ", "Ш"]];

  const serbianAlpha6 = [
  ["А", "Б", "В", "Г", "Д"],
  ["Ђ", "Е", "Ж", "З", "И"],
  ["Ј", "К", "Л", "Љ", "М"],
  ["Н", "Њ", "О", "П", "Р"],
  ["С", "Т", "Ћ", "У", "Ф"],
  ["Х", "Ц", "Ч", "Џ", "Ш"]];


  const swedishQwerty = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "Å"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L", "Ö", "Ä"],
  ["Z", "X", "C", "V", "B", "N", "M"]];

  const norwegianQwerty = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "Å"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L", "Ø", "Æ"],
  ["Z", "X", "C", "V", "B", "N", "M", "É", "Ö", "Œ"]];


  const englishQwerty = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["Z", "X", "C", "V", "B", "N", "M"]];


  const serbianQwerty = [
  ["Љ", "Њ", "Е", "Р", "Т", "З", "У", "И", "О", "П", "Ш", "Ђ"],
  ["А", "С", "Д", "Ф", "Г", "Х", "Ј", "К", "Л", "Ч", "Ћ", "Ж"],
  [ "Џ", "Ц", "В", "Б", "Н", "М"]];


  const getRows = () => {
    if (usesIcelandicKeys) {
      // On-screen layout with direct keys for accented vowels and Icelandic letters.
      if (layout === 'qwerty') return ['ERTYUIOPÐÚÍÓ', 'ASDFGHJKLÆÖ', 'ÞXVBNMÁÉÝ'].map(row => Array.from(row));
      const letters = Array.from(ICELANDIC_ORDINARY_ACTIVATION.alphabet);
      const width = Math.ceil(letters.length / rowCount);
      return Array.from({ length: rowCount }, (_, index) => letters.slice(index * width, (index + 1) * width));
    }
    if(language==='de'||language==='es'||language==='ja'||language==='fr'||language==='nb'||language==='fi'||language==='da'){
      const letters=Array.from(alphabetFor(language));
      if(layout==='qwerty'&&language==='fr')return ['AZERTYUIOP','QSDFGHJKLM','WXCVBN'].map(row=>Array.from(row));
      if(layout==='qwerty'&&language==='de')return [...['QWERTZUIOPÜ','ASDFGHJKLÖÄ','YXCVBNM'].map(row=>Array.from(row))];
      if(layout==='qwerty'&&language==='es')return ['QWERTYUIOP','ASDFGHJKLÑ','ZXCVBNM'].map(row=>Array.from(row));
      if(layout==='qwerty'&&(language==='nb'||language==='fi'||language==='da')){
        const rows=(language==='nb'||language==='da'?norwegianQwerty:swedishQwerty).map(row=>row.filter(letter=>alphabetFor(language).includes(letter)));
        const included=new Set(rows.flat());
        rows[2].push(...Array.from(alphabetFor(language)).filter(letter=>!included.has(letter)));
        return rows;
      }
      const width=language==='ja'?5:Math.ceil(letters.length/rowCount);
      return Array.from({length:Math.ceil(letters.length/width)},(_,i)=>letters.slice(i*width,(i+1)*width));
    }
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
      return (language === "sv") ? swedishQwerty : englishQwerty;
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

  if(!usesIcelandicKeys && (language==='zh-Hans'||language==='ko'||language==='ja'))return <>{newWordControl}<CharacterInput extraLetters={extraScriptLetters} key={language} {...{language,onGuess,disabled,guessedLetters,correctLetters,letterSize,rowCount}}/></>;
  const rows = getRows().map(row => [...row]);
  const isQwerty = layout === "qwerty";
  const flexibleKeyWidth = !isQwerty || language !== 'sv' || usesIcelandicKeys;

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

  const hasLongRows = rows.some((row) => row.length > 9);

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

  const renderButton = (letter: string, index: number) =>
  visibleLetters && !visibleLetters.has(letter)
    ? <div key={letter} aria-hidden="true" className={flexibleKeyWidth ? "relative min-w-0 flex-1" : "relative shrink-0"}>
        <span className={`${isQwerty && hasLongRows ? currentSize.buttonQwerty : currentSize.button} ${flexibleKeyWidth ? "!w-full min-w-0" : ""} block rounded-lg sm:rounded-xl md:rounded-2xl border border-primary/10 bg-white/25`} />
      </div>
    : <div key={letter} className={flexibleKeyWidth ? "relative min-w-0 flex-1" : "relative shrink-0"}>
  <motion.button
    ref={button => { if (button) letterButtons.current.set(letter, button); else letterButtons.current.delete(letter); }}
    type="button"
    aria-label={letter}
    aria-describedby={feedback.descriptionFor(letter)}
    aria-expanded={alternatives(letter) ? variants===letter : undefined}
    aria-controls={alternatives(letter) ? variantPanelId : undefined}
    aria-keyshortcuts={alternatives(letter) ? "ArrowDown" : undefined}
    onKeyDown={e => {
      if (!disabled && alternatives(letter) && e.key === 'ArrowDown') {
        e.preventDefault();
        if (variants === letter) focusFirstVariant();
        else {
          focusVariantsOnOpen.current = true;
          setVariants(letter);
        }
      }
      if (e.key === 'Escape') closeVariants();
    }}
    onPointerDown={(e) => {
      if(e.button!==0)return;
      clearHold();
      e.currentTarget.setPointerCapture(e.pointerId);
      held.current=false;
      if(alternatives(letter) && !disabled) holdTimer.current=setTimeout(()=>{held.current=true;setVariants(letter);},450);
    }}
    onPointerUp={clearHold}
    onPointerLeave={clearHold}
    onPointerCancel={clearHold}
    onContextMenu={e=>{if(alternatives(letter))e.preventDefault();}}

    onClick={() => { clearHold(); if(held.current){held.current=false;return;} if(!guessedLetters.has(letter))onGuess(letter); }}
    disabled={disabled || (guessedLetters.has(letter) && !alternatives(letter))}
    className={`
        ${isQwerty && hasLongRows ?
    `${currentSize.buttonQwerty} ${currentSize.textQwerty}` :
    `${currentSize.button} ${currentSize.text}`}
        ${flexibleKeyWidth ? "!w-full min-w-0 select-none touch-manipulation" : ""}
        select-none touch-manipulation
        rounded-lg sm:rounded-xl md:rounded-2xl font-bold
        transition-[width,height,font-size,line-height,background-color] duration-150 ease-out motion-reduce:transition-none
        ${
    getButtonStyle(letter)}
        ${disabled || guessedLetters.has(letter) ? "cursor-not-allowed" : `cursor-pointer ${reduceMotion ? "" : "hover:scale-105 active:scale-95"}`}
      `}
    initial={reduceMotion ? false : { opacity: 0, scale: 0.5, rotate: -10 }}
    animate={{ opacity: 1, scale: 1, rotate: 0 }}
    transition={reduceMotion ? { duration: 0 } : { delay: Math.min(index, 15) * 0.02, type: "spring", stiffness: 400, damping: 15 }}
    whileTap={reduceMotion ? undefined : { scale: 0.9 }}
    whileHover={reduceMotion ? undefined : !disabled && !guessedLetters.has(letter) ? { y: -4, rotate: 2 } : {}}>

      {letter}
    </motion.button>
    {alternatives(letter) && <button type="button" aria-label={letter+' · '+alternatives(letter)} aria-expanded={variants===letter} aria-controls={variantPanelId} disabled={disabled} onClick={()=>{clearHold();held.current=false;setVariants(variants===letter?null:letter);}} className="absolute -bottom-1 -right-1 rounded-full bg-white border border-primary/30 w-5 h-5 text-xs leading-none shadow">▾</button>}
    </div>;


  const toggleLayout = () => {
    setLayout((prev) => prev === "alphabetical" ? "qwerty" : "alphabetical");
  };


  const kbLabel = gameText(language, "Tangentbord", "Keyboard", "Тастатура");
  const abcLabel = language === 'sr' ? 'АБВГ' : 'ABCD';
  const isAlphabetical = layout === 'alphabetical';

  // Approved reference: no ornamental keycap border. The QWERTY choice
  // uses a simple purple keyboard pictogram and a fine divider.
  // Both labels remain readable and the entire pill is one accessible button.
  const getToggleText = () => (
    <>
      <span aria-hidden="true"
        className={`keyboard-layout-switch__abc ${isAlphabetical ? 'is-selected' : ''}`}>
        {abcLabel}
      </span>
      <span aria-hidden="true" className="keyboard-layout-switch__arrows">
        <svg viewBox="0 0 36 24" fill="none" focusable="false">
          <path d="M4 12H32 M4 12L11 5 M4 12L11 19 M32 12L25 5 M32 12L25 19"
            stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span aria-hidden="true"
        className={`keyboard-layout-switch__keyboard ${!isAlphabetical ? 'is-selected' : ''}`}>
        <svg className="keyboard-layout-switch__icon" viewBox="0 0 38 32" fill="none" focusable="false">
          <rect x="2.5" y="2.5" width="33" height="27" rx="4.5"
            stroke="currentColor" strokeWidth="2.7"/>
          <g fill="currentColor">
            <rect x="7" y="8" width="4.5" height="4" rx="1"/>
            <rect x="14" y="8" width="4.5" height="4" rx="1"/>
            <rect x="21" y="8" width="4.5" height="4" rx="1"/>
            <rect x="28" y="8" width="3" height="4" rx="1"/>
            <rect x="7" y="15" width="4.5" height="4" rx="1"/>
            <rect x="14" y="15" width="4.5" height="4" rx="1"/>
            <rect x="21" y="15" width="4.5" height="4" rx="1"/>
            <rect x="28" y="15" width="3" height="4" rx="1"/>
            <rect x="10" y="22.5" width="20" height="3" rx="1.5"/>
          </g>
        </svg>
        <span className="keyboard-layout-switch__separator"/>
        <span className="keyboard-layout-switch__word">{kbLabel}</span>
      </span>
    </>
  );

  let cumulativeIndex = 0;

  return (
    <div data-game-keyboard="" data-letter-size={letterSize} className="relative w-full">
      {feedback.descriptions}

      <motion.div
        className="flex flex-col gap-1 sm:gap-1.5 md:gap-2 items-center px-1 sm:px-3 py-2 sm:py-3 bg-gradient-to-b from-muted/30 to-muted/10 rounded-xl sm:rounded-3xl backdrop-blur-sm w-full mt-2"
        initial={reduceMotion ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.4 }}>

        {/* Layout toggle + Sign toggle */}
        <div className={`${newWordControl ? "main-keyboard-controls " : ""}flex max-w-full items-center justify-center gap-1.5 mb-0.5 sm:mb-2`}>
          <motion.button
            type="button"
            onClick={toggleLayout}
            aria-label={`${abcLabel} ↔ ${kbLabel}`}
            aria-pressed={layout === 'qwerty'}
            data-keyboard-layout={layout}
            className={`keyboard-layout-switch ${currentSize.text}`}
            whileHover={undefined}
            whileTap={reduceMotion ? undefined : { scale: 0.985 }}>

            <span className="keyboard-layout-switch__inner">
              {getToggleText()}
            </span>
          </motion.button>
          {newWordControl}
          {onBackToModePicker && (
            <motion.button
              type="button"
              onClick={onBackToModePicker}
              className={geographyModePicker
                ? "shrink-0 w-9 h-9 sm:w-10 sm:h-10 p-0 rounded-full border-0 text-[#593878] bg-transparent hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#503579] transition-all"
                : "p-1.5 sm:p-2 rounded-full text-white shadow-md hover:shadow-lg transition-all"}
              style={geographyModePicker ? undefined : { background: '#FF6B6B' }}
              onMouseEnter={e => { if (!geographyModePicker) e.currentTarget.style.background = '#e05555'; }}
              onMouseLeave={e => { if (!geographyModePicker) e.currentTarget.style.background = '#FF6B6B'; }}
              whileHover={reduceMotion ? undefined : { scale: 1.05 }}
              whileTap={reduceMotion ? undefined : { scale: 0.92 }}
              title={geographyModePicker ? geographyChoiceLabel : gameText(language, "Tillbaka", "Back", "Назад")}
              aria-label={geographyModePicker ? geographyChoiceLabel : gameText(language, "Tillbaka", "Back", "Назад")}
            >
              {geographyModePicker ? <GeographyChoiceIcon mode={geographyViewMode} /> : <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={3} />}
            </motion.button>
          )}
          {showSignToggle && onSignToggle &&
            <motion.button
              onClick={onSignToggle}
              className="relative flex items-center justify-center w-[116px] h-[116px] sm:w-[132px] sm:h-[132px] bg-transparent transition-all overflow-visible"
              whileHover={reduceMotion ? undefined : { scale: 1.08 }}
              whileTap={reduceMotion ? undefined : { scale: 0.92 }}>
              <CircularArrowsSvg className="absolute inset-0 w-full h-full text-foreground pointer-events-none" />
              <span className="relative z-10 text-[8px] sm:text-[9px] font-bold text-white leading-tight text-center -mt-1">✋<br/>{gameText(language,'Dra & Släpp','Drag & Drop','Превуци')}</span>
            </motion.button>
          }
        </div>

        {/* Keyboard rows */}
        <div
          ref={keyboardRef}
          className={`flex flex-col gap-1 sm:gap-1.5 md:gap-2 items-center w-full min-w-0 ${
          isQwerty && hasLongRows ? "max-w-[320px] sm:max-w-md md:max-w-lg lg:max-w-2xl" : "max-w-[340px] sm:max-w-md md:max-w-lg lg:max-w-2xl"}`
          }>

          {rows.map((row, rowIndex) => {
            const startIndex = cumulativeIndex;
            cumulativeIndex += row.length;
            return (
              <div key={rowIndex} data-testid="letter-row" style={flexibleKeyWidth ? {width: `${row.length / Math.max(...rows.map(r=>r.length)) * 100}%`} : undefined} className={`flex ${!isQwerty ? "flex-nowrap min-w-0" : ""} ${!isQwerty || hasLongRows ? "gap-[3px] sm:gap-1.5" : "gap-1.5 sm:gap-2"} md:gap-2.5 justify-center`}>
                {row.map((letter, index) => renderButton(letter, startIndex + index))}
              </div>);

          })}
        </div>

        {variants && isQwerty && <div id={variantPanelId} ref={variantPanelRef} role="group" aria-label={variants}
          onKeyDown={e => {
            if (e.key === 'Escape') {
              e.preventDefault();
              e.stopPropagation();
              closeVariants();
            }
          }} className="flex flex-wrap justify-center gap-2 p-2 rounded-xl bg-white border border-primary/30">
          {Array.from(alternatives(variants)).map(c=><button type="button" key={c} aria-describedby={feedback.descriptionFor(c)} disabled={disabled||guessedLetters.has(c)} onClick={()=>{closeVariants();onGuess(c);}} className={`rounded-xl min-w-10 min-h-10 px-2 text-xl font-bold ${getButtonStyle(c)}`}>{c}</button>)}
          <button type="button" aria-label={gameText(language,'Stäng','Close','Затвори')} onClick={closeVariants} className="px-3">×</button>
        </div>}

      </motion.div>
    </div>);

};

export default Keyboard;


