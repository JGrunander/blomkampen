import { useState, useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Maximize2, Minimize2, ZoomIn, Rows3, Type, Plus, X, RotateCcw, Volume2, VolumeX, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import ReactCountryFlag from "react-country-flag";
import BabblarnaCharacter from "./BabblarnaCharacter";
import SignLanguageCharacter from "./SignLanguageCharacter";
import ToddlerDragDrop from "./ToddlerDragDrop";
import { motion, AnimatePresence } from "framer-motion";
import { getRandomWord, WordData, Difficulty, swedishWords } from "@/data/swedishWords";
import { getRandomEnglishWord, englishWords } from "@/data/englishWords";
import { getRandomSerbianWord, serbianWords } from "@/data/serbianWords";
import FlowerDisplay, { FlowerType, PotType, getFlowerColors } from "./FlowerDisplay";
import WordDisplay from "./WordDisplay";
import Keyboard from "./Keyboard";
import GameStatus from "./GameStatus";
import HintCard from "./HintCard";
import HintOffer from "./HintOffer";
import TitleFlower from "./TitleFlower";
import WordFilterDropdown from "./WordFilterDropdown";
import DifficultySettings from "./DifficultySettings";
import LanguageSelector, { Language } from "./LanguageSelector";
import { transformHintData, HintDifficulty } from "@/utils/hintTransformer";
import { isCountryCategory, getCountryCode, getCountryCoords, getCustomMapImage, setCustomMapImage } from "@/utils/countryFlagHelper";
import germanyMapImg from "@/assets/maps/germany.png";
import swedenMapImg from "@/assets/maps/sweden.png";
import { getHintInLanguage, HintLanguage } from "@/utils/hintLanguageHelper";
import { setAudioMuted, isAudioMuted } from "@/utils/audioMute";
import { useLetterSounds } from "@/hooks/useLetterSounds";
import { type WordFilter, type WordClass, matchesFilter, thematicCategories, getWordClassLabel, getWordClassDescription } from "@/utils/wordClassHelper";

// Register custom map images
setCustomMapImage("DE", germanyMapImg);
setCustomMapImage("SE", swedenMapImg);

const DEFAULT_MAX_WRONG = 6;
const DEFAULT_DIFFICULTY: Difficulty = "easy";
const DEFAULT_LANGUAGE: Language = "sv";
const SUPER_HARD_MAX_WRONG = 2; // 2 fel tillåtet = 2 blad

const getWord = (language: Language, difficulty: Difficulty, lastWord?: string, filter?: WordFilter): WordData => {
  // Get the full word list for the language
  const allWords = language === "sv" ? swedishWords : language === "en" ? englishWords : serbianWords;
  
  // Filter by difficulty
  let filtered = allWords.filter(w => w.difficulty === difficulty);
  
  // Apply filter (including "all" which excludes special categories)
  if (filter) {
    const fFiltered = filtered.filter(w => matchesFilter(w.category, filter));
    if (fFiltered.length > 0) filtered = fFiltered;
  }
  
  // Avoid same word as last
  if (filtered.length > 1) {
    filtered = filtered.filter(w => w.word !== lastWord);
  }
  
  if (filtered.length === 0) {
    return { word: "TOM", hint: "Ordlistan är tom just nu", category: "⏳ Väntar", difficulty };
  }
  
  return filtered[Math.floor(Math.random() * filtered.length)];
};

const getValidLetters = (language: Language): string => {
  if (language === "sv") return "ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ";
  if (language === "en") return "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  return "АБВГДЂЕЖЗИЈКЛЉМНЊОПРСТЋУФХЦЧЏШ";
};

interface HangmanGameProps {
  /** Teacher-created word list (from a QR code) – overrides the built-in lists */
  customWords?: WordData[];
  customListName?: string;
  forcedLanguage?: Language;
}

const HangmanGame = ({ customWords, customListName, forcedLanguage }: HangmanGameProps = {}) => {
  const hasCustomWords = !!customWords && customWords.length > 0;

  // Pick a word: teacher list when present, otherwise the built-in lists
  const pickWord = useCallback(
    (lang: Language, diff: Difficulty, lastWord?: string, filter?: WordFilter): WordData => {
      if (customWords && customWords.length > 0) {
        let pool = customWords;
        if (pool.length > 1 && lastWord) pool = pool.filter(w => w.word !== lastWord);
        return pool[Math.floor(Math.random() * pool.length)];
      }
      return getWord(lang, diff, lastWord, filter);
    },
    [customWords],
  );

  const [language, setLanguage] = useState<Language>(() => {
    if (forcedLanguage) return forcedLanguage;
    try {
      // URL override (used by /titel-preview iframes): ?lang=sv|en|sr
      const params = new URLSearchParams(window.location.search);
      const urlLang = params.get("lang");
      if (urlLang === "sv" || urlLang === "en" || urlLang === "sr") return urlLang as Language;
    } catch {}
    return DEFAULT_LANGUAGE;
  });

  const urlLangLocked = (() => {
    if (forcedLanguage) return true;
    try {
      const params = new URLSearchParams(window.location.search);
      const urlLang = params.get("lang");
      return urlLang === "sv" || urlLang === "en" || urlLang === "sr";
    } catch { return false; }
  })();

  // Geo-IP detection: pick the language that matches the visitor's country on every new visit.
  // A previously saved language must not override the current computer's IP location.
  useEffect(() => {
    if (urlLangLocked) return;
    const controller = new AbortController();

    const languageForCountry = (country: string): Language => {
      if (country === "SE") return "sv";
      // Only actual Serbian-speaking countries
      if (["RS", "ME", "BA"].includes(country)) return "sr";
      return "en";
    };

    // Browser language is the most reliable signal – use it when it is clear
    const browserLang = (() => {
      const langs = (navigator.languages && navigator.languages.length
        ? navigator.languages
        : [navigator.language || ""]).map((l) => l.toLowerCase());
      for (const l of langs) {
        if (l.startsWith("sv")) return "sv" as Language;
        if (l.startsWith("sr")) return "sr" as Language;
        if (l.startsWith("en")) return "en" as Language;
      }
      return null;
    })();

    const fetchGeo = async () => {
      const endpoints = ["https://ipapi.co/json/", "https://ipwho.is/"];
      for (const url of endpoints) {
        try {
          const res = await fetch(url, { signal: controller.signal });
          if (!res.ok) continue;
          const data = await res.json();
          // Only trust a proper 2-letter ISO country code
          const raw = String(data?.country_code ?? "").toUpperCase();
          if (/^[A-Z]{2}$/.test(raw)) return raw;
        } catch {
          if (controller.signal.aborted) return "";
        }
      }
      return "";
    };


    fetchGeo().then((country) => {
      if (controller.signal.aborted) return;
      const geoLang = country ? languageForCountry(country) : null;
      const next = geoLang ?? browserLang ?? DEFAULT_LANGUAGE;
      setLanguage(next);
    });


    return () => controller.abort();
  }, [urlLangLocked]);


  // Mute state for the game UI (shared via localStorage + postMessage)
  const [muted, setMuted] = useState<boolean>(() => isAudioMuted());

  // Listen for mute commands from parent preview window
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.data?.type === "set-muted") {
        const v = !!e.data.muted;
        setAudioMuted(v);
        setMuted(v);
      }
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === "blomkampen.audioMuted") {
        const v = e.newValue === "1";
        setAudioMuted(v);
        setMuted(v);
      }
    };
    window.addEventListener("message", onMsg);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("message", onMsg);
      window.removeEventListener("storage", onStorage);
    };
  }, []);



  const [titlePickerOpen, setTitlePickerOpen] = useState(false);
  const [titleZoomed, setTitleZoomed] = useState<"sv" | "en" | "sr" | null>(null);

  const [difficulty, setDifficulty] = useState<Difficulty>(DEFAULT_DIFFICULTY);

  const [currentWord, setCurrentWord] = useState<WordData>(() =>
    pickWord(DEFAULT_LANGUAGE, DEFAULT_DIFFICULTY, undefined, { type: "all" })
  );
  const [guessedLetters, setGuessedLetters] = useState<Set<string>>(new Set());
  const [wrongGuesses, setWrongGuesses] = useState(0);
  const { playCorrectSound, playWrongSound } = useLetterSounds();

  // Settings state - applied immediately
  const [maxWrongGuesses, setMaxWrongGuesses] = useState(DEFAULT_MAX_WRONG);
  const [isSuperHard, setIsSuperHard] = useState(false);
  const [toddlerMode, setToddlerMode] = useState(false);
  const [toddlerInputMode, setToddlerInputMode] = useState<"drag" | "keyboard" | null>(null);
  const [signAlphabetDragMode, setSignAlphabetDragMode] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const [hintDifficulty, setHintDifficulty] = useState<HintDifficulty>("easy");
  const [activeHintDifficulty, setActiveHintDifficulty] = useState<HintDifficulty>("easy");
  const [flowerType, setFlowerType] = useState<FlowerType>("classic");
  const [potType, setPotType] = useState<PotType>("terracotta");
  
  // Hint language (separate from game language)
  const [hintLanguage, setHintLanguage] = useState<HintLanguage>(DEFAULT_LANGUAGE);
  
  // Word filter (category/word class)
  const [wordFilter, setWordFilter] = useState<WordFilter>({ type: "all" });
  
  // Word class info overlay
  const [wordClassInfo, setWordClassInfo] = useState<WordClass | null>(null);
  
  // "BRA JOBBAT!" feedback popup
  const [showBraJobbat, setShowBraJobbat] = useState(false);
  
  // Win streak tracking (without using extra help)
  const [winStreak, setWinStreak] = useState(0);
  const [usedExtraHelp, setUsedExtraHelp] = useState(false);
  const [showChallengeSuggestion, setShowChallengeSuggestion] = useState(false);
  
  // Zoom/scale control for the entire game view
  const [viewScale, setViewScale] = useState(90);
  
  // Fullscreen state
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement && !(document as any).webkitFullscreenElement) {
        // Enter fullscreen
        const elem = document.documentElement;
        if (elem.requestFullscreen) {
          await elem.requestFullscreen();
        } else if ((elem as any).webkitRequestFullscreen) {
          await (elem as any).webkitRequestFullscreen();
        } else if ((elem as any).msRequestFullscreen) {
          await (elem as any).msRequestFullscreen();
        }
      } else {
        // Exit fullscreen
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if ((document as any).webkitExitFullscreen) {
          await (document as any).webkitExitFullscreen();
        } else if ((document as any).msExitFullscreen) {
          await (document as any).msExitFullscreen();
        }
      }
    } catch (err) {
      console.log('Fullscreen not supported');
    }
  }, []);
  
  // Listen for fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement || !!(document as any).webkitFullscreenElement);
    };
    
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
    };
  }, []);
  
  // Temporary indicator state for size controls
  const [activeIndicator, setActiveIndicator] = useState<'page' | 'rows' | 'letters' | null>(null);
  const indicatorTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [sizeMenuOpen, setSizeMenuOpen] = useState(false);
  const sizeMenuTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [sizeButtonVisible, setSizeButtonVisible] = useState(true);
  const [blinkLayoutToggle, setBlinkLayoutToggle] = useState(false);
  const [countryViewMode, setCountryViewMode] = useState<"flag" | "map" | null>(null);
  const [countryVisible, setCountryVisible] = useState(true);
  const [showFlagEnlarged, setShowFlagEnlarged] = useState(false);
  const blinkTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const startBlinkToggle = () => {
    setBlinkLayoutToggle(true);
    if (blinkTimeoutRef.current) clearTimeout(blinkTimeoutRef.current);
    blinkTimeoutRef.current = setTimeout(() => setBlinkLayoutToggle(false), 30000);
  };

  // Auto-hide the size button after 30 seconds on initial load
  useEffect(() => {
    const t = setTimeout(() => {
      setSizeButtonVisible(false);
      setSizeMenuOpen(false);
      startBlinkToggle();
    }, 30000);
    return () => clearTimeout(t);
  }, []);
  
  const resetSizeMenuTimeout = () => {
    if (sizeMenuTimeoutRef.current) clearTimeout(sizeMenuTimeoutRef.current);
    sizeMenuTimeoutRef.current = setTimeout(() => {
      setActiveIndicator(null);
      setSizeMenuOpen(false);
      setSizeButtonVisible(false);
      startBlinkToggle();
    }, 30000);
  };

  const showIndicator = (type: 'page' | 'rows' | 'letters') => {
    if (indicatorTimeoutRef.current) {
      clearTimeout(indicatorTimeoutRef.current);
    }
    setActiveIndicator(type);
    resetSizeMenuTimeout();
  };
  // Hint offer state
  const [showHintOffer, setShowHintOffer] = useState(false);
  const [hintOfferShown, setHintOfferShown] = useState(false);
  
  // Store original settings before help offer changes them
  const [originalShowHint, setOriginalShowHint] = useState<boolean | null>(null);
  const [originalHintDifficulty, setOriginalHintDifficulty] = useState<HintDifficulty | null>(null);
  
  const correctLetters = new Set([...guessedLetters].filter(letter => currentWord.word.includes(letter)));
  const gameWon = currentWord.word.split("").every(letter => letter === "-" || letter === " " || guessedLetters.has(letter));
  const isSignAlphabet = currentWord.category.includes("Teckenspråk Alfabet");
  // Per-word detection: is this specific word from a special (toddler) category?
  const specialCategoryNames = ["Babblarna", "Teckenspråk Vanliga", "Teckenspråk Alfabet", "TemaSkola", "PassarAlder1-3"];
  const isCurrentWordSpecial = specialCategoryNames.some(key => currentWord.category.includes(key));
  // Special words never lose; standard words use maxWrongGuesses
  const gameLost = !isCurrentWordSpecial && !isSignAlphabet && wrongGuesses >= maxWrongGuesses;
  const gameOver = gameWon || gameLost;
  const handleGuess = useCallback((letter: string) => {
    if (gameOver || guessedLetters.has(letter)) return;
    const newGuessed = new Set([...guessedLetters, letter]);
    setGuessedLetters(newGuessed);
    if (currentWord.word.includes(letter)) {
      playCorrectSound();
    } else {
      playWrongSound();
      setWrongGuesses(prev => prev + 1);
    }
  }, [gameOver, guessedLetters, currentWord.word, playCorrectSound, playWrongSound]);
  const startNewGame = useCallback(() => {
    const nextHintDifficulty = originalHintDifficulty !== null ? originalHintDifficulty : hintDifficulty;

    // Restore original settings if they were changed by help offer
    if (originalShowHint !== null) {
      setShowHint(originalShowHint);
      setOriginalShowHint(null);
    }
    if (originalHintDifficulty !== null) {
      setHintDifficulty(originalHintDifficulty);
      setOriginalHintDifficulty(null);
    }
    
    const nextWord = pickWord(language, difficulty, currentWord.word, wordFilter);
    setCurrentWord(nextWord);
    setGuessedLetters(new Set());
    setWrongGuesses(0);
    setHintOfferShown(false);
    setShowHintOffer(false);
    setCountryVisible(true);
    setShowFlagEnlarged(false);
    setActiveHintDifficulty(nextHintDifficulty);
    setUsedExtraHelp(false);

    // Keep the chosen input mode (drag/keyboard) – user changes it manually via back arrow
  }, [language, difficulty, wordFilter, originalShowHint, originalHintDifficulty, hintDifficulty, currentWord.word, pickWord]);
  
  // Check if we should show hint offer (when 2 guesses remaining)
  const remainingGuesses = maxWrongGuesses - wrongGuesses;
  const shouldOfferHelp = remainingGuesses === 2 && !hintOfferShown && !gameOver;
  
  // Determine what type of help to offer based on current settings
  const getHintOfferType = (): "showHint" | "easyHint" | "revealLetter" => {
    if (!showHint) return "showHint";
    if (activeHintDifficulty === "hard") return "easyHint";
    return "revealLetter"; // Easy mode - offer to reveal a letter
  };
  const hintOfferType = getHintOfferType();
  
  // Always show offer at 2 remaining guesses (all modes get some help option)
  const shouldShowOffer = shouldOfferHelp;

  // Trigger hint offer when conditions are met
  useEffect(() => {
    if (shouldShowOffer && !showHintOffer) {
      setShowHintOffer(true);
    }
  }, [shouldShowOffer, showHintOffer]);

  // Track win streak without extra help
  useEffect(() => {
    if (gameWon) {
      if (!usedExtraHelp) {
        setWinStreak(prev => {
          const newStreak = prev + 1;
          if (newStreak >= 3) {
            setShowChallengeSuggestion(true);
          }
          return newStreak;
        });
      } else {
        setWinStreak(0);
      }
    }
    if (gameLost) {
      setWinStreak(0);
    }
  }, [gameWon, gameLost]);

  const handleHintOfferAccept = useCallback(() => {
    if (!showHint) {
      // No hints mode -> show easy hints (save original)
      if (originalShowHint === null) {
        setOriginalShowHint(showHint);
        setOriginalHintDifficulty(hintDifficulty);
      }
      setShowHint(true);
      setHintDifficulty("easy");
      setActiveHintDifficulty("easy");
    } else if (activeHintDifficulty === "hard") {
      // Vague hints mode -> switch to easy hints (save original)
      if (originalHintDifficulty === null) {
        setOriginalHintDifficulty(hintDifficulty);
      }
      setHintDifficulty("easy");
      setActiveHintDifficulty("easy");
    } else {
      // Easy hints mode -> reveal a random unguessed letter
      const unguessedLetters = currentWord.word
        .split("")
        .filter(letter => !guessedLetters.has(letter));
      
      if (unguessedLetters.length > 0) {
        const randomLetter = unguessedLetters[Math.floor(Math.random() * unguessedLetters.length)];
        setGuessedLetters(prev => new Set([...prev, randomLetter]));
      }
    }
    setShowHintOffer(false);
    setHintOfferShown(true);
    setUsedExtraHelp(true);
  }, [showHint, activeHintDifficulty, hintDifficulty, currentWord.word, guessedLetters, originalShowHint, originalHintDifficulty]);

  const handleHintDifficultyChange = useCallback((newDifficulty: HintDifficulty) => {
    setHintDifficulty(newDifficulty);
  }, []);

  // Update maxWrongGuesses without resetting the current word
  const handleMaxWrongChange = useCallback((newMax: number) => {
    setMaxWrongGuesses(newMax);
    setIsSuperHard(false); // Disable super hard when manually changing
    // If the player already has more wrong guesses than the new max, keep playing
    // The game will end naturally on the next wrong guess
  }, []);

  // Toggle super hard mode
  const handleSuperHardToggle = useCallback(() => {
    const newSuperHard = !isSuperHard;
    setIsSuperHard(newSuperHard);
    setMaxWrongGuesses(newSuperHard ? SUPER_HARD_MAX_WRONG : DEFAULT_MAX_WRONG);
    setDifficulty("hard"); // Super hard always uses hard words
    setCurrentWord(pickWord(language, "hard", undefined, wordFilter));
    setGuessedLetters(new Set());
    setWrongGuesses(0);
    setActiveHintDifficulty(hintDifficulty);
  }, [isSuperHard, language, wordFilter, hintDifficulty]);

  // Handle toddler mode toggle
  const handleToddlerModeChange = useCallback((enabled: boolean) => {
    setToddlerMode(enabled);
    if (enabled) {
      setToddlerInputMode(null); // No input mode pre-selected
      // Auto-select Babblarna category and easy difficulty
      const babblarnaFilter: WordFilter = { type: "category", categoryKey: "Babblarna" };
      setWordFilter(babblarnaFilter);
      setDifficulty("easy");
      setIsSuperHard(false);
      setShowHint(true);
      setHintDifficulty("easy");
      setCurrentWord(pickWord(language, "easy", undefined, babblarnaFilter));
      setGuessedLetters(new Set());
      setWrongGuesses(0);
      setActiveHintDifficulty("easy");
    }
  }, [language]);

  // Reset game when difficulty changes
  const handleDifficultyChange = useCallback((newDifficulty: Difficulty) => {
    setDifficulty(newDifficulty);
    setIsSuperHard(false);
    setToddlerMode(false);
    setCurrentWord(pickWord(language, newDifficulty, undefined, wordFilter));
    setGuessedLetters(new Set());
    setWrongGuesses(0);
    setActiveHintDifficulty(hintDifficulty);
  }, [language, wordFilter, hintDifficulty]);

  // Reset game when language changes
  const handleLanguageChange = useCallback((newLanguage: Language) => {
    setLanguage(newLanguage);
    setCurrentWord(pickWord(newLanguage, difficulty, undefined, wordFilter));
    setGuessedLetters(new Set());
    setWrongGuesses(0);
    setActiveHintDifficulty(hintDifficulty);
    // Show size adjustment button on language change
    setSizeButtonVisible(true);
    setBlinkLayoutToggle(false);
    setSizeMenuOpen(false);
    if (sizeMenuTimeoutRef.current) clearTimeout(sizeMenuTimeoutRef.current);
    sizeMenuTimeoutRef.current = setTimeout(() => {
      setSizeButtonVisible(false);
      setSizeMenuOpen(false);
      startBlinkToggle();
    }, 30000);
  }, [difficulty, wordFilter, hintDifficulty]);

  // Handle word filter change
  const handleWordFilterChange = useCallback((newFilter: WordFilter) => {
    setWordFilter(newFilter);
    setCurrentWord(pickWord(language, difficulty, undefined, newFilter));
    setGuessedLetters(new Set());
    setWrongGuesses(0);
    setActiveHintDifficulty(hintDifficulty);
    // Auto-enable toddler mode when Babblarna or Teckenspråk is selected
    const specialKeys = ["Babblarna", "Teckenspråk Vanliga", "Teckenspråk Alfabet", "TemaSkola", "PassarAlder1-3"];
    const hasSpecial = (f: WordFilter): boolean => {
      if (f.type === "category") return specialKeys.includes(f.categoryKey);
      if (f.type === "multi") return f.selections.some(s => s.type === "category" && specialKeys.includes(s.categoryKey));
      return false;
    };
    const isSpecialFilter = hasSpecial(newFilter);
    const wasSpecialFilter = hasSpecial(wordFilter);
    if (isSpecialFilter) {
      setToddlerMode(true);
      if (!toddlerInputMode) setToddlerInputMode(null); // Show mode picker
    } else {
      setToddlerMode(false);
      setToddlerInputMode(null);
    }
    // Detect country category and show picker
    const isCountryFilter = (f: WordFilter): boolean => {
      if (f.type === "category") return isCountryCategory("🌍 " + f.categoryKey) || f.categoryKey === "Länder" || f.categoryKey === "Europa" || f.categoryKey === "Asien" || f.categoryKey === "Afrika" || f.categoryKey === "Nordamerika" || f.categoryKey === "Sydamerika" || f.categoryKey === "Oceanien";
      if (f.type === "multi") return f.selections.some(s => isCountryFilter(s));
      return false;
    };
    if (isCountryFilter(newFilter)) {
      setCountryViewMode(null); // Show picker
      setCountryVisible(true);
    }
    // Show word class info overlay for 2 seconds
    if (newFilter.type === "wordclass") {
      setWordClassInfo(newFilter.wordClass);
    } else {
      setWordClassInfo(null);
    }
  }, [language, difficulty, hintDifficulty, toddlerInputMode, toddlerMode, wordFilter]);

  // Word class info stays until manually closed

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toUpperCase();
      const validLetters = getValidLetters(language);
      if (validLetters.includes(key)) {
        handleGuess(key);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleGuess, language]);
  // Keyboard control states (lifted up from Keyboard component)
  const [keyboardLetterSize, setKeyboardLetterSize] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [keyboardRowCount, setKeyboardRowCount] = useState<3 | 4 | 5 | 6>(3);
  const [userSetRowCount, setUserSetRowCount] = useState(false);
  
  const handleKeyboardLetterSizeChange = (size: number) => {
    setKeyboardLetterSize(Math.max(1, Math.min(5, size)) as 1 | 2 | 3 | 4 | 5);
  };
  
  const handleKeyboardRowCountChange = (count: number) => {
    setKeyboardRowCount(Math.max(3, Math.min(6, count)) as 3 | 4 | 5 | 6);
    setUserSetRowCount(true);
  };

  // Refs for current values to use in global wheel handler
  const keyboardRowCountRef = useRef(keyboardRowCount);
  const keyboardLetterSizeRef = useRef(keyboardLetterSize);
  const lastWheelTimeRef = useRef(0);
  const lastStepTimeRef = useRef(0);
  const accumulatedDeltaRef = useRef(0);
  keyboardRowCountRef.current = keyboardRowCount;
  keyboardLetterSizeRef.current = keyboardLetterSize;
  
  // Global wheel event listener for size controls
  useEffect(() => {
    if (!activeIndicator) return;
    
    // Reset accumulated delta when indicator changes
    accumulatedDeltaRef.current = 0;
    
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      
      if (activeIndicator === 'page') {
        // Page zoom: use time-based throttle for smooth continuous adjustment
        const now = Date.now();
        if (now - lastWheelTimeRef.current < 100) return;
        lastWheelTimeRef.current = now;
        const delta = e.deltaY > 0 ? -3 : 3;
        setViewScale(prev => Math.min(150, Math.max(50, prev + delta)));
      } else {
        // Rows & Letters: accumulate delta, trigger at threshold for precise 1-step control
        accumulatedDeltaRef.current += e.deltaY;
        const threshold = 80; // Pixels needed to trigger one step
        
        if (Math.abs(accumulatedDeltaRef.current) >= threshold) {
          // Some devices fire multiple wheel events per notch; limit to 1 step per ~250ms
          const now = Date.now();
          if (now - lastStepTimeRef.current < 250) {
            // Keep it clamped at threshold so next allowed tick produces exactly one step
            accumulatedDeltaRef.current = Math.sign(accumulatedDeltaRef.current) * threshold;
            return;
          }
          lastStepTimeRef.current = now;

          const direction = accumulatedDeltaRef.current > 0 ? -1 : 1;
          accumulatedDeltaRef.current = 0; // Reset after triggering
          
          if (activeIndicator === 'rows') {
            const currentVal = keyboardRowCountRef.current;
            const newValue = Math.min(6, Math.max(3, currentVal + direction)) as 3 | 4 | 5 | 6;
            if (newValue !== currentVal) {
              keyboardRowCountRef.current = newValue;
              handleKeyboardRowCountChange(newValue);
            }
          } else if (activeIndicator === 'letters') {
            const currentVal = keyboardLetterSizeRef.current;
            const newValue = Math.min(5, Math.max(1, currentVal + direction)) as 1 | 2 | 3 | 4 | 5;
            if (newValue !== currentVal) {
              keyboardLetterSizeRef.current = newValue;
              handleKeyboardLetterSizeChange(newValue);
            }
          }
        }
      }
    };
    
    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleWheel);
  }, [activeIndicator]);

  return (
    <div className="min-h-screen flex items-start justify-center relative overflow-hidden select-none" style={{ WebkitTapHighlightColor: 'transparent' }}>
      {/* Mute toggle button - tiny speaker icon that grows on hover/touch */}
      <div className="fixed top-3 left-3 z-[9999] flex flex-col items-center gap-1 group">
        <button
          onClick={() => {
            const v = !muted;
            setAudioMuted(v);
            setMuted(v);
          }}
          className={`w-7 h-7 sm:w-6 sm:h-6 rounded-full text-white border-2 border-white flex items-center justify-center transition-all duration-300 ease-out ${
            muted
              ? "bg-[#FF9F68]/30 opacity-60 shadow-sm group-hover:w-10 group-hover:h-10 group-hover:opacity-100 group-hover:shadow-md group-active:w-10 group-active:h-10"
              : "bg-[#FF9F68] shadow-sm group-hover:w-10 group-hover:h-10 group-hover:shadow-[0_0_16px_rgba(255,159,104,0.55)] group-hover:ring-4 group-hover:ring-[#FF9F68]/60 group-active:w-10 group-active:h-10 group-active:shadow-[0_0_16px_rgba(255,159,104,0.55)] group-active:ring-4 group-active:ring-[#FF9F68]/60"
          }`}
          title={muted ? (language === "sv" ? "Sätt på ljud" : language === "en" ? "Unmute" : "Укључи звук") : (language === "sv" ? "Stäng av ljud" : language === "en" ? "Mute" : "Искључи звук")}
          aria-label={muted ? (language === "sv" ? "Sätt på ljud" : language === "en" ? "Unmute" : "Укључи звук") : (language === "sv" ? "Stäng av ljud" : language === "en" ? "Mute" : "Искључи звук")}
        >
          {muted ? (
            <VolumeX className="w-3.5 h-3.5 sm:w-3 sm:h-3 group-hover:w-5 group-hover:h-5 group-active:w-5 group-active:h-5 transition-all duration-300" strokeWidth={2.5} />
          ) : (
            <Volume2 className="w-3.5 h-3.5 sm:w-3 sm:h-3 group-hover:w-5 group-hover:h-5 group-active:w-5 group-active:h-5 transition-all duration-300" strokeWidth={2.5} />
          )}
        </button>
        <span className={`text-[8px] font-extrabold leading-tight tracking-wide text-center drop-shadow-sm opacity-0 group-hover:opacity-100 group-active:opacity-100 transition-opacity duration-300 ${muted ? "text-[#FF9F68]/70" : "text-[#FF9F68]"}`}>
          {muted
            ? (language === "sv" ? "LJUD PÅ" : language === "en" ? "SOUND ON" : "УКЉУЧИ ЗВУК")
            : (language === "sv" ? "LJUD AV" : language === "en" ? "SOUND OFF" : "ИСКЉУЧИ ЗВУК")}
        </span>
      </div>
      {/* Fullscreen toggle button - fixed top right */}
      <button
        onClick={toggleFullscreen}
        className="fixed top-1 right-1 z-[9999] p-1 rounded-full bg-white/90 dark:bg-card/90 backdrop-blur-sm shadow-sm border border-border hover:bg-white dark:hover:bg-card transition-all"
        title={isFullscreen ? (language === "sv" ? "Avsluta helskärm" : language === "en" ? "Exit fullscreen" : "Изађи из целог екрана") : (language === "sv" ? "Helskärm" : language === "en" ? "Fullscreen" : "Цео екран")}
      >
        {isFullscreen ? (
          <Minimize2 className="w-3.5 h-3.5 text-foreground" />
        ) : (
          <Maximize2 className="w-3.5 h-3.5 text-foreground" />
        )}
      </button>
      {/* Main content with scale transform */}
      <div 
        className="flex flex-col items-center pt-1 sm:pt-2 md:pt-3 pb-0 px-2 sm:px-4 w-full origin-top"
        style={{ 
          transform: `scale(${viewScale / 100})`,
          transition: 'transform 0.4s cubic-bezier(0.25, 0.1, 0.25, 1)',
          willChange: 'transform'
        }}
      >
        {/* Header - compact on all screens */}
        <motion.div className="text-center mb-1 sm:mb-2" initial={{
          opacity: 0,
          y: -20
        }} animate={{
          opacity: 1,
          y: 0
        }}>
          <h1 className="mb-0 flex items-center justify-center gap-0 sm:gap-0.5">
            <span
              style={{ marginRight: '-8px', cursor: 'pointer', position: 'relative' }}
              onClick={() => {
                if (sizeMenuOpen) {
                  setSizeMenuOpen(false);
                  setActiveIndicator(null);
                  setSizeButtonVisible(false);
                  startBlinkToggle();
                } else {
                  setSizeButtonVisible(true);
                  setBlinkLayoutToggle(false);
                  setSizeMenuOpen(false);
                  if (sizeMenuTimeoutRef.current) clearTimeout(sizeMenuTimeoutRef.current);
                  sizeMenuTimeoutRef.current = setTimeout(() => {
                    setSizeButtonVisible(false);
                    setSizeMenuOpen(false);
                    startBlinkToggle();
                  }, 30000);
                }
              }}
            >
              <TitleFlower colors={getFlowerColors(flowerType, 6)} />
              {!sizeButtonVisible && (
                <span
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    fontSize: '16px',
                    fontWeight: 900,
                    color: 'white',
                    textShadow: '0 1px 3px rgba(0,0,0,0.4)',
                    pointerEvents: 'none',
                    lineHeight: 1,
                  }}
                >
                  +
                </span>
              )}
            </span>
            <span
              className="parklek-title"
              onClick={() => setTitlePickerOpen(true)}
              style={{ cursor: 'pointer' }}
              title={language === "en" ? "Choose title" : language === "sr" ? "Изабери наслов" : "Jämför svensk, engelsk och serbisk rubrik"}
            >
              {(language === "en"
                ? ["B","L","O","O","M","B","A","T","T","L","E"]
                : language === "sr"
                ? ["Б","Л","О","М","К","А","М","П","Е","Н"]
                : ["B","L","O","M","K","A","M","P","E","N"]
              ).map((ch, i) => <span key={i}>{ch}</span>)}
            </span>


            <span
              style={{ marginLeft: '-14px', cursor: 'pointer', position: 'relative' }}
              onClick={() => {
                if (sizeMenuOpen) {
                  setSizeMenuOpen(false);
                  setActiveIndicator(null);
                  setSizeButtonVisible(false);
                  startBlinkToggle();
                } else {
                  setSizeButtonVisible(true);
                  setBlinkLayoutToggle(false);
                  setSizeMenuOpen(false);
                  if (sizeMenuTimeoutRef.current) clearTimeout(sizeMenuTimeoutRef.current);
                  sizeMenuTimeoutRef.current = setTimeout(() => {
                    setSizeButtonVisible(false);
                    setSizeMenuOpen(false);
                    startBlinkToggle();
                  }, 30000);
                }
              }}
            >
              <TitleFlower colors={getFlowerColors(flowerType, 6)} />
              {!sizeButtonVisible && (
                <span
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    fontSize: '16px',
                    fontWeight: 900,
                    color: 'white',
                    textShadow: '0 1px 3px rgba(0,0,0,0.4)',
                    pointerEvents: 'none',
                    lineHeight: 1,
                    animation: 'blink-once-per-minute 60s infinite',
                  }}
                >
                  +
                </span>
              )}
            </span>
          </h1>

          {/* Title variant picker modal (svensk vs engelsk rubrik) */}
          {titlePickerOpen && createPortal(
            <div
              className="fixed inset-0 z-[10000] bg-background/95 backdrop-blur-sm flex flex-col items-center justify-center p-4"
              onClick={() => { setTitlePickerOpen(false); setTitleZoomed(null); }}
            >
              <div
                className="w-full max-w-5xl bg-card rounded-3xl border-2 border-primary/20 shadow-2xl p-6 sm:p-8"
                onClick={(e) => e.stopPropagation()}
              >
                {!titleZoomed ? (
                  <>
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-lg sm:text-xl font-bold text-foreground">
                        {language === "en" ? "Choose title" : language === "sr" ? "Изабери наслов" : "Välj rubrik"}
                      </h2>
                      <button
                        onClick={() => setTitlePickerOpen(false)}
                        className="rounded-full p-2 hover:bg-muted transition-colors"
                        aria-label="Stäng"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {([
                        { code: "sv" as const, label: "Svenska 🇸🇪", letters: ["B","L","O","M","K","A","M","P","E","N"] },
                        { code: "en" as const, label: "English 🇬🇧", letters: ["B","L","O","O","M","B","A","T","T","L","E"] },
                        { code: "sr" as const, label: "БЛОМКАМПЕН 🇷🇸", letters: ["Б","Л","О","М","К","А","М","П","Е","Н"] },
                      ]).map((v) => {
                        const isActive = language === v.code;
                        return (
                          <div
                            key={v.code}
                            className={`rounded-2xl border-2 p-4 flex flex-col items-center gap-3 transition-all ${
                              isActive ? "border-primary bg-primary/5" : "border-border"
                            }`}
                          >
                            <div className="text-sm font-semibold flex items-center gap-2">
                              <span>{v.label}</span>
                              {isActive && (
                                <span className="text-xs px-2 py-0.5 rounded-full bg-primary text-primary-foreground">
                                  {language === "en" ? "Active" : language === "sr" ? "Активно" : "Aktiv"}
                                </span>
                              )}
                            </div>
                            <div className="w-full h-24 flex items-center justify-center overflow-hidden">
                              <span className="parklek-title" style={{ transform: "scale(0.5)", transformOrigin: "center" }}>
                                {v.letters.map((ch, i) => <span key={i}>{ch}</span>)}
                              </span>
                            </div>
                            <div className="flex gap-2 w-full">
                              <Button variant="outline" className="flex-1 gap-2" onClick={() => setTitleZoomed(v.code)}>
                                <ZoomIn className="w-4 h-4" /> {language === "en" ? "Zoom" : language === "sr" ? "Увећај" : "Zooma"}
                              </Button>
                              <Button
                                className="flex-1 gap-2"
                                disabled={isActive}
                                onClick={() => {
                                  setLanguage(v.code);
                                  setTitlePickerOpen(false);
                                }}
                              >
                                {language === "en" ? "Select" : language === "sr" ? "Изабери" : "Välj"}
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center gap-6 py-4">
                    <div className="w-full overflow-x-auto flex items-center justify-center py-6">
                      <span className="parklek-title" style={{ transform: "scale(1.4)", transformOrigin: "center" }}>
                        {(titleZoomed === "en"
                          ? ["B","L","O","O","M","B","A","T","T","L","E"]
                          : titleZoomed === "sr"
                          ? ["Б","Л","О","М","К","А","М","П","Е","Н"]
                          : ["B","L","O","M","K","A","M","P","E","N"]
                        ).map((ch, i) => <span key={i}>{ch}</span>)}
                      </span>
                    </div>
                    <div className="flex gap-3">
                      <Button variant="outline" onClick={() => setTitleZoomed(null)}>
                        {language === "en" ? "Back" : language === "sr" ? "Назад" : "Tillbaka"}
                      </Button>
                      <Button
                        onClick={() => {
                          if (titleZoomed) setLanguage(titleZoomed);
                          setTitleZoomed(null);
                          setTitlePickerOpen(false);
                        }}
                      >
                        {language === "en" ? "Select this" : language === "sr" ? "Изабери овај" : "Välj denna"}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>,
            document.body
          )}


          
          {/* Size control under title */}
          <div className="flex items-center justify-center gap-1.5 -mt-4 sm:-mt-5 scale-90 sm:scale-95">
            <AnimatePresence>
              {sizeButtonVisible && !sizeMenuOpen && (
                <motion.button
                  initial={{ opacity: 0, x: -60, y: -20, scale: 0.2 }}
                  animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -60, y: -20, scale: 0.1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  onClick={() => {
                    setSizeMenuOpen(true);
                    setBlinkLayoutToggle(false);
                    resetSizeMenuTimeout();
                  }}
                  className="px-4 py-1.5 sm:px-5 sm:py-2 rounded-full font-extrabold text-xs sm:text-sm text-white shadow-md transition-all tracking-wide"
                  style={{ background: 'linear-gradient(135deg, #F5A623, #E09500)' }}
                >
                  {language === "sv" ? <><span className="animate-pulse" style={{ fontWeight: 900, textShadow: '0 0 6px rgba(255,255,255,0.6)' }}>(TRYCK)</span> ÄNDRA STORLEK PÅ SPELET <span className="animate-pulse" style={{ fontWeight: 900, textShadow: '0 0 6px rgba(255,255,255,0.6)' }}>(TRYCK)</span></> : language === "en" ? <><span className="animate-pulse" style={{ fontWeight: 900, textShadow: '0 0 6px rgba(255,255,255,0.6)' }}>(PRESS)</span> CHANGE GAME SIZE <span className="animate-pulse" style={{ fontWeight: 900, textShadow: '0 0 6px rgba(255,255,255,0.6)' }}>(PRESS)</span></> : <><span className="animate-pulse" style={{ fontWeight: 900, textShadow: '0 0 6px rgba(255,255,255,0.6)' }}>(ПРИТИСНИ)</span> ПРОМЕНИ ВЕЛИЧИНУ ИГРЕ <span className="animate-pulse" style={{ fontWeight: 900, textShadow: '0 0 6px rgba(255,255,255,0.6)' }}>(ПРИТИСНИ)</span></>}
                </motion.button>
              )}
            </AnimatePresence>
            <AnimatePresence>
              {sizeMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="flex items-center gap-1.5 bg-background/80 dark:bg-background/80 backdrop-blur-sm rounded-full px-2 py-1 shadow-sm border border-border">
                    <button
                      onClick={() => showIndicator('page')}
                      className="px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-full font-bold transition-all flex items-center justify-center gap-1.5 text-white text-[10px] sm:text-xs bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 shadow-sm"
                    >
                      <span className="flex items-center justify-center w-4 h-4 rounded-full bg-black/20">
                        <ZoomIn className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                      </span>
                      {language === "sv" ? "Helsida" : language === "en" ? "Page" : "Страница"}
                    </button>
                    <button
                      onClick={() => showIndicator('rows')}
                      className="px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-full font-bold transition-all flex items-center justify-center gap-1.5 text-white text-[10px] sm:text-xs bg-gradient-to-br from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-sm"
                    >
                      <span className="flex items-center justify-center w-4 h-4 rounded-full bg-black/20">
                        <Rows3 className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                      </span>
                      {language === "sv" ? "Rader" : language === "en" ? "Rows" : "Редови"}
                    </button>
                    <button
                      onClick={() => showIndicator('letters')}
                      className="px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-full font-bold transition-all flex items-center justify-center gap-1.5 text-white text-[10px] sm:text-xs bg-gradient-to-br from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 shadow-sm"
                    >
                      <span className="flex items-center justify-center w-4 h-4 rounded-full bg-black/20">
                        <Type className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                      </span>
                      {language === "sv" ? "Bokstäver" : language === "en" ? "Letters" : "Слова"}
                    </button>
                    
                    <AnimatePresence mode="wait">
                      {activeIndicator === 'page' && (
                        <motion.div
                          key="page-slider"
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -10 }}
                          transition={{ duration: 0.15 }}
                          className="flex items-center gap-1"
                        >
                          <input
                            type="range"
                            min={50}
                            max={150}
                            step={1}
                            value={viewScale}
                            onChange={(e) => { setViewScale(Number(e.target.value)); }}
                            className="w-12 sm:w-16 h-1 appearance-none cursor-pointer rounded-full bg-gradient-to-r from-blue-300 to-blue-500"
                          />
                          <span className="text-[7px] sm:text-[9px] font-bold text-blue-600 min-w-[22px] text-center">
                            {viewScale}%
                          </span>
                        </motion.div>
                      )}
                      {activeIndicator === 'rows' && (
                        <motion.div
                          key="rows-buttons"
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -10 }}
                          transition={{ duration: 0.15 }}
                          className="flex items-center gap-0.5"
                        >
                          {[3, 4, 5, 6].map((num) => (
                            <button
                              key={num}
                              onClick={() => handleKeyboardRowCountChange(num)}
                              className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full font-bold text-[8px] sm:text-[10px] transition-all ${
                                keyboardRowCount === num
                                  ? 'bg-emerald-500 text-white shadow-sm'
                                  : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                              }`}
                            >
                              {num}
                            </button>
                          ))}
                        </motion.div>
                      )}
                      {activeIndicator === 'letters' && (
                        <motion.div
                          key="letters-slider"
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -10 }}
                          transition={{ duration: 0.15 }}
                          className="flex items-center gap-1"
                        >
                          <input
                            type="range"
                            min={1}
                            max={5}
                            step={1}
                            value={keyboardLetterSize}
                            onChange={(e) => handleKeyboardLetterSizeChange(Number(e.target.value))}
                            className="w-12 sm:w-16 h-1 appearance-none cursor-pointer rounded-full bg-gradient-to-r from-orange-300 to-orange-500"
                          />
                          <span className="text-[7px] sm:text-[9px] font-bold text-orange-600 min-w-[22px] text-center">
                            {keyboardLetterSize}x
                          </span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Action Buttons - smaller on mobile */}
        <motion.div className="relative z-50 pointer-events-auto mt-1 sm:mt-0 mb-1 sm:mb-2 flex flex-wrap justify-center gap-1.5 sm:gap-3" initial={{
          opacity: 0
        }} animate={{
          opacity: 1
        }} transition={{
          delay: 0.2
        }}>
          {!hasCustomWords && (
            <>
              <LanguageSelector language={language} onLanguageChange={handleLanguageChange} />
              <WordFilterDropdown
                language={language}
                wordFilter={wordFilter}
                onWordFilterChange={handleWordFilterChange}
                toddlerInputMode={toddlerInputMode}
                onToddlerInputModeChange={setToddlerInputMode}
              />
            </>
          )}

          <DifficultySettings 
            difficulty={difficulty} 
            maxWrongGuesses={maxWrongGuesses} 
            onDifficultyChange={handleDifficultyChange} 
            onMaxWrongGuessesChange={handleMaxWrongChange} 
            onSuperHardToggle={handleSuperHardToggle} 
            isSuperHard={isSuperHard} 
            showHint={showHint} 
            onShowHintChange={setShowHint} 
            hintDifficulty={hintDifficulty} 
            onHintDifficultyChange={handleHintDifficultyChange}
            language={language}
            toddlerMode={toddlerMode}
            onToddlerModeChange={handleToddlerModeChange}
            toddlerInputMode={toddlerInputMode}
            onToddlerInputModeChange={setToddlerInputMode}
          />
        </motion.div>

        {/* Hint + Flower with selector - compact layout */}
        <div className="mb-1 sm:mb-2 flex flex-col items-center gap-0 sm:gap-1 w-full max-w-4xl justify-center">
          {/* Hint card with optional help offer - hidden for Teckenspråk Alfabet */}
          {!isSignAlphabet && (
          <div className="relative z-50 pointer-events-auto flex items-center gap-2 sm:gap-3 scale-95 sm:scale-105">
            {(() => {
              // Get hint in the selected hint language
              const translatedHint = getHintInLanguage(currentWord, language, hintLanguage);
              
              const transformed = showHint 
                ? transformHintData(translatedHint.hint, translatedHint.category, currentWord.word, activeHintDifficulty, hintLanguage, translatedHint.vagueHint)
                : null;
              return (
                <HintCard 
                  hint={transformed?.hint} 
                  category={transformed?.category || translatedHint.category}
                  language={language} 
                  hintLanguage={hintLanguage}
                  onHintLanguageChange={setHintLanguage}
                  onNewGame={startNewGame}
                  showHint={showHint}
                  word={currentWord.word}
                />
              );
            })()}
            
          </div>
          )}
          {/* "Ny bokstav" button for Teckenspråk Alfabet (since HintCard is hidden) */}
          {isSignAlphabet && (
            <div className="relative z-50 pointer-events-auto flex items-center justify-center scale-95 sm:scale-105">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={startNewGame}
                  className="h-10 sm:h-11 px-3.5 rounded-full bg-gradient-to-r from-amber-100/80 to-orange-100/80 hover:from-amber-200 hover:to-orange-200 border border-amber-300/50 gap-1.5 transition-all duration-200"
                >
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-400 flex items-center justify-center flex-shrink-0 shadow-sm">
                    <RotateCcw className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-white" strokeWidth={3} />
                  </div>
                  <span className="font-bold text-amber-700 text-xs sm:text-sm">
                    {language === "sv" ? "Ny" : language === "en" ? "New" : "Ново"}
                  </span>
                </Button>
              </motion.div>
            </div>
          )}
          {/* Flower Display - clickable to change flower type, moved down with mt-4 */}
          <div className="relative z-10 flex items-center justify-center gap-0 -my-20 sm:-my-16 md:-my-14 pointer-events-none">
            <BabblarnaCharacter word={currentWord.word} category={currentWord.category} visible={!gameOver && isCurrentWordSpecial} />
            <SignLanguageCharacter word={currentWord.word} category={currentWord.category} visible={!gameOver && isCurrentWordSpecial} />
            {/* Flag/Map toggle + display to the left of flower — only for country categories */}
            {isCountryCategory(currentWord.category) && countryViewMode && (() => {
              const countryCode = getCountryCode(currentWord.word);
              const coords = countryCode ? getCountryCoords(countryCode) : null;
              const customMapImg = countryCode ? getCustomMapImage(countryCode) : null;
              const toggleVisible = () => setCountryVisible(prev => !prev);
              const hideLabel = countryVisible
                ? (language === "sv" ? "Dölj" : language === "en" ? "Hide" : "Сакриј")
                : (countryViewMode === "flag"
                    ? (language === "sv" ? "Visa flagga" : language === "en" ? "Show flag" : "Прикажи заставу")
                    : (language === "sv" ? "Visa karta" : language === "en" ? "Show map" : "Прикажи мапу"));
              return countryCode ? (
                <div className="pointer-events-auto flex-shrink-0 flex flex-col items-center gap-0.5 mt-4 -mr-[3mm]">
                  <button style={{ marginTop: '6mm' }}
                    onClick={toggleVisible}
                    className={`flex items-center justify-center rounded-lg border-2 px-2.5 py-1 transition-all ${
                      countryVisible
                        ? 'border-amber-400 bg-amber-50 text-amber-700'
                        : 'border-primary/30 bg-background hover:border-primary/50 text-muted-foreground'
                    }`}
                  >
                    <span className="text-xs sm:text-sm font-extrabold leading-tight">{hideLabel}</span>
                  </button>
                  <AnimatePresence mode="wait">
                    {countryVisible && countryViewMode === "flag" && (
                      <motion.div
                        key="flag"
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        className="relative cursor-pointer group -mt-[1mm] ml-[2mm]"
                        onClick={() => setShowFlagEnlarged(true)}
                      >
                        <ReactCountryFlag
                          countryCode={countryCode}
                          svg
                          style={{ width: '7em', height: '7em', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}
                        />
                        <div className="absolute bottom-[calc(0.5rem+2mm)] right-0.5 bg-background/70 backdrop-blur-sm rounded-full p-0.5 shadow-md border border-border/50 opacity-60 group-hover:opacity-100 transition-opacity">
                          <ZoomIn className="w-3 h-3 text-foreground/70" />
                        </div>
                      </motion.div>
                    )}
                    {countryVisible && countryViewMode === "map" && coords && (
                      <motion.div
                        key="map"
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        className="relative cursor-pointer group -mt-[1mm] ml-[2mm]"
                        onClick={() => setShowFlagEnlarged(true)}
                      >
                        {customMapImg ? (
                          <img
                            src={customMapImg}
                            alt="Country map"
                            width={112}
                            height={112}
                            style={{ borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', objectFit: 'cover' }}
                          />
                        ) : (
                          <iframe
                            title="Country map"
                            width="112"
                            height="112"
                            style={{ borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', border: 'none', pointerEvents: 'none' }}
                            src={`https://www.openstreetmap.org/export/embed.html?bbox=${coords.lng - 20/coords.zoom},${coords.lat - 15/coords.zoom},${coords.lng + 20/coords.zoom},${coords.lat + 15/coords.zoom}&layer=mapnik&marker=${coords.lat},${coords.lng}`}
                          />
                        )}
                        <div className={`absolute ${customMapImg ? 'bottom-1 right-1' : 'bottom-[calc(0.5rem+2mm)] right-0.5'} bg-background/70 backdrop-blur-sm rounded-full p-0.5 shadow-md border border-border/50 opacity-60 group-hover:opacity-100 transition-opacity`}>
                          <ZoomIn className="w-3 h-3 text-foreground/70" />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  {showFlagEnlarged && createPortal(
                    <div
                      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/85"
                      onClick={() => setShowFlagEnlarged(false)}
                    >
                      <div className="relative">
                        <button
                          onClick={() => setShowFlagEnlarged(false)}
                          className="absolute -top-3 -right-3 z-10 bg-background rounded-full p-1.5 shadow-lg border border-border hover:bg-accent transition-colors"
                        >
                          <X className="w-5 h-5" />
                        </button>
                        {countryViewMode === "flag" ? (
                          <ReactCountryFlag
                            countryCode={countryCode}
                            svg
                            style={{ width: '14em', height: '14em', borderRadius: '16px', boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}
                          />
                        ) : customMapImg ? (
                          <img
                            src={customMapImg}
                            alt="Country map enlarged"
                            width={350}
                            height={300}
                            style={{ borderRadius: '16px', boxShadow: '0 8px 32px rgba(0,0,0,0.3)', objectFit: 'cover' }}
                          />
                        ) : coords ? (
                          <iframe
                            title="Country map enlarged"
                            width="350"
                            height="300"
                            style={{ borderRadius: '16px', boxShadow: '0 8px 32px rgba(0,0,0,0.3)', border: 'none' }}
                            src={`https://www.openstreetmap.org/export/embed.html?bbox=${coords.lng - 20/coords.zoom},${coords.lat - 15/coords.zoom},${coords.lng + 20/coords.zoom},${coords.lat + 15/coords.zoom}&layer=mapnik&marker=${coords.lat},${coords.lng}`}
                          />
                        ) : null}
                      </div>
                    </div>,
                    document.body
                  )}
                </div>
              ) : null;
            })()}
            <div className="relative flex-shrink-0 pointer-events-auto">
              <motion.div
                className="scale-[0.4] sm:scale-[0.5] md:scale-[0.6]"
                style={{ transformOrigin: "center" }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                <FlowerDisplay
                  wrongGuesses={(toddlerMode || isSignAlphabet) ? 0 : wrongGuesses}
                  maxWrong={maxWrongGuesses}
                  gameWon={gameWon}
                  scale={1}
                  flowerType={flowerType}
                  potType={potType}
                  onFlowerTypeChange={setFlowerType}
                  onPotTypeChange={setPotType}
                />
              </motion.div>
            </div>
            {/* Hint offer next to flower - hidden in toddler mode */}
            {!toddlerMode && (
              <div className="pointer-events-auto flex-shrink-0 -ml-[3mm]">
                <HintOffer
                  show={showHintOffer}
                  type={hintOfferType}
                  language={language}
                  onAccept={handleHintOfferAccept}
                />
              </div>
            )}
          </div>
        </div>

        {/* Game Area */}
        <div className="flex flex-col items-center gap-2 sm:gap-3 md:gap-4 w-full max-w-4xl">
          {/* Game Content */}
          <div className="flex flex-col items-center justify-center gap-2 sm:gap-4 md:gap-6 w-full mt-8 sm:mt-10">
            {/* Country mode picker - shown when country category is selected but no mode chosen */}
            {isCountryCategory(currentWord.category) && countryViewMode === null ? (
              <div className="flex flex-col items-center gap-4 py-8">
                <p className="text-lg font-bold text-foreground">
                  {language === "sv" ? "Välj ett läge:" : language === "en" ? "Choose a mode:" : "Изабери режим:"}
                </p>
                <div className="flex gap-4">
                  <button
                    onClick={() => setCountryViewMode("flag")}
                    className="rounded-2xl px-6 py-4 text-center transition-all bg-amber-50 border-2 border-amber-200 hover:border-amber-400 hover:bg-amber-100 text-amber-700"
                  >
                    <span className="text-3xl block mb-1">🏳️</span>
                    <p className="text-sm font-bold">
                      {language === "sv" ? "Flaggor" : language === "en" ? "Flags" : "Заставе"}
                    </p>
                  </button>
                  <button
                    onClick={() => setCountryViewMode("map")}
                    className="rounded-2xl px-6 py-4 text-center transition-all bg-amber-50 border-2 border-amber-200 hover:border-amber-400 hover:bg-amber-100 text-amber-700"
                  >
                    <span className="text-3xl block mb-1">🗺️</span>
                    <p className="text-sm font-bold">
                      {language === "sv" ? "Kartor" : language === "en" ? "Maps" : "Мапе"}
                    </p>
                  </button>
                </div>
              </div>
            ) : toddlerMode && !toddlerInputMode ? (
              /* Mode picker - shown when toddler mode is on but no input mode selected */
              <div className="flex flex-col items-center gap-4 py-8">
                <p className="text-lg font-bold text-foreground">
                  {language === "sv" ? "Välj ett läge:" : language === "en" ? "Choose a mode:" : "Изабери режим:"}
                </p>
                <div className="flex gap-4">
                  <button
                    onClick={() => setToddlerInputMode("keyboard")}
                    className="rounded-2xl px-6 py-4 text-center transition-all bg-purple-50 border-2 border-purple-200 hover:border-purple-400 hover:bg-purple-100 text-purple-600"
                  >
                    <span className="text-3xl block mb-1">⌨️</span>
                    <p className="text-sm font-bold">
                      {language === "sv" ? "Tangentbord" : language === "en" ? "Keyboard" : "Тастатура"}
                    </p>
                  </button>
                  <button
                    onClick={() => setToddlerInputMode("drag")}
                    className="rounded-2xl px-6 py-4 text-center transition-all bg-purple-50 border-2 border-purple-200 hover:border-purple-400 hover:bg-purple-100 text-purple-600"
                  >
                    <span className="text-3xl block mb-1">✋</span>
                    <p className="text-sm font-bold">
                      {language === "sv" ? "Dra & Släpp" : language === "en" ? "Drag & Drop" : "Превуци"}
                    </p>
                  </button>
                </div>
              </div>
            ) : toddlerMode && isCurrentWordSpecial && toddlerInputMode === "drag" ? (
              /* Special category word in drag mode - no fail, with back button */
              <ToddlerDragDrop
                word={currentWord.word}
                guessedLetters={guessedLetters}
                onGuess={handleGuess}
                language={language}
                gameOver={gameOver}
                letterSize={keyboardLetterSize}
                rowCount={keyboardRowCount}
                onRowCountChange={setKeyboardRowCount}
                userSetRowCount={userSetRowCount}
                onBackToModePicker={() => setToddlerInputMode(null)}
              />
            ) : toddlerMode && isCurrentWordSpecial && toddlerInputMode === "keyboard" ? (
              /* Special category word in keyboard mode - no fail, with back button */
              <>
                <WordDisplay word={currentWord.word} guessedLetters={guessedLetters} gameOver={gameOver} />
                <Keyboard 
                  guessedLetters={guessedLetters} 
                  correctLetters={correctLetters} 
                  onGuess={handleGuess} 
                  disabled={gameOver} 
                  language={language}
                  letterSize={keyboardLetterSize}
                  rowCount={keyboardRowCount}
                  onRowCountChange={setKeyboardRowCount}
                  userSetRowCount={userSetRowCount}
                  blinkToggle={blinkLayoutToggle}
                  onBackToModePicker={() => setToddlerInputMode(null)}
                />
              </>
            ) : (
              /* Standard mode - normal keyboard with wrong guesses counter, no back button */
              <>
                {/* Word Display + Wrong guesses counter - hidden when sign alphabet drag mode is active */}
                {!(currentWord.category.includes("Teckenspråk Alfabet") && signAlphabetDragMode) && (
                <div className="flex items-center gap-2 sm:gap-4">
                  <WordDisplay word={currentWord.word} guessedLetters={guessedLetters} gameOver={gameOver} />
                  
                  {/* Wrong guesses counter - hidden for special categories */}
                  {!isCurrentWordSpecial && !isSignAlphabet && (
                  <motion.div 
                    className="flex flex-col items-center gap-1 sm:gap-1.5 translate-y-1 sm:translate-y-2 -translate-x-2 sm:-translate-x-6"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <span className="text-[10px] sm:text-xs md:text-sm font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-gradient-to-r from-red-500 to-red-600 text-white shadow-md shadow-red-200/50" style={{ fontFamily: "'Baloo 2', cursive" }}>
                      {language === "sv" ? "Fel" : language === "en" ? "Wrong" : "Грешке"}
                    </span>
                    <div className="flex flex-col gap-1 sm:gap-1.5 items-center">
                      {(() => {
                        const dotsPerRow = Math.ceil(maxWrongGuesses / 2);
                        const firstRowCount = dotsPerRow;
                        const secondRowCount = maxWrongGuesses - dotsPerRow;
                        
                        return (
                          <>
                            <div className="flex gap-1 sm:gap-1.5">
                              {Array.from({ length: firstRowCount }).map((_, i) => (
                                <motion.div 
                                  key={i} 
                                  className={`w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full transition-all duration-300 ${
                                    i < wrongGuesses 
                                      ? "bg-gradient-to-br from-red-600 to-red-700 shadow-md shadow-red-400/50" 
                                      : "bg-white border-2 border-red-300 shadow-sm"
                                  }`} 
                                  animate={i === wrongGuesses - 1 ? { scale: [1, 1.4, 1] } : {}} 
                                  transition={{ duration: 0.3 }} 
                                />
                              ))}
                            </div>
                            {secondRowCount > 0 && (
                              <div className="flex gap-1 sm:gap-1.5">
                                {Array.from({ length: secondRowCount }).map((_, i) => {
                                  const dotIndex = firstRowCount + i;
                                  return (
                                    <motion.div 
                                      key={dotIndex} 
                                      className={`w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full transition-all duration-300 ${
                                        dotIndex < wrongGuesses 
                                          ? "bg-gradient-to-br from-red-600 to-red-700 shadow-md shadow-red-400/50" 
                                          : "bg-white border-2 border-red-300 shadow-sm"
                                      }`} 
                                      animate={dotIndex === wrongGuesses - 1 ? { scale: [1, 1.4, 1] } : {}} 
                                      transition={{ duration: 0.3 }} 
                                    />
                                  );
                                })}
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  </motion.div>
                  )}
                </div>
                )}

                {/* Sign alphabet drag mode toggle + Keyboard/DragDrop */}
                {currentWord.category.includes("Teckenspråk Alfabet") && signAlphabetDragMode ? (
                  <>
                    <div className="flex items-center justify-center mb-2">
                      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={startNewGame}
                          className="h-10 sm:h-11 px-3.5 rounded-full bg-gradient-to-r from-amber-100/80 to-orange-100/80 hover:from-amber-200 hover:to-orange-200 border border-amber-300/50 gap-1.5 transition-all duration-200"
                        >
                          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-400 flex items-center justify-center flex-shrink-0 shadow-sm">
                            <RotateCcw className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-white" strokeWidth={3} />
                          </div>
                          <span className="font-bold text-amber-700 text-xs sm:text-sm">
                            {language === "sv" ? "Ny" : language === "en" ? "New" : "Ново"}
                          </span>
                        </Button>
                      </motion.div>
                    </div>
                    <ToddlerDragDrop
                      showSignToggle={true}
                      onSignToggle={() => setSignAlphabetDragMode(false)}
                      word={currentWord.word}
                      guessedLetters={guessedLetters}
                      onGuess={handleGuess}
                      language={language}
                      gameOver={gameOver}
                      letterSize={keyboardLetterSize}
                      rowCount={keyboardRowCount}
                      onRowCountChange={setKeyboardRowCount}
                      userSetRowCount={userSetRowCount}
                    />
                  </>
                ) : (
                  <Keyboard 
                    guessedLetters={guessedLetters} 
                    correctLetters={correctLetters} 
                    onGuess={handleGuess} 
                    disabled={gameOver} 
                    language={language}
                    letterSize={keyboardLetterSize}
                    rowCount={keyboardRowCount}
                    onRowCountChange={setKeyboardRowCount}
                    userSetRowCount={userSetRowCount}
                    showSignToggle={isCurrentWordSpecial && currentWord.category.includes("Teckenspråk Alfabet")}
                    onSignToggle={() => setSignAlphabetDragMode(true)}
                    blinkToggle={blinkLayoutToggle}
                    onBackToModePicker={isCountryCategory(currentWord.category) && countryViewMode ? () => setCountryViewMode(null) : undefined}
                  />
                )}
              </>
            )}
          </div>
        </div>

        {/* Teacher mode entry – compact initial, expands on hover */}
        {!hasCustomWords && (
          <a
            href="/larare"
            className="group fixed bottom-2 right-2 z-[60] pointer-events-auto flex items-center gap-1 px-2 py-1.5 rounded-full border border-slate-400/60 bg-transparent text-slate-600/90 text-[11px] sm:text-xs font-semibold shadow-sm backdrop-blur-sm hover:bg-slate-700/85 hover:text-white/95 hover:border-transparent hover:shadow-md active:bg-slate-700/85 active:text-white/95 active:border-transparent transition-all duration-300"
            title="Lärarläge – skapa ordlistor och QR-koder"
          >
            <GraduationCap className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="inline-flex items-center">
              <span className="inline-block">{language === "en" ? "T" : language === "sr" ? "У" : "L"}</span><span className="max-w-0 overflow-hidden opacity-0 group-hover:max-w-[12rem] group-hover:opacity-100 group-active:max-w-[12rem] group-active:opacity-100 transition-all duration-300 whitespace-nowrap">{language === "en" ? "eacher mode" : language === "sr" ? "читељски режим" : "ärarläge"}</span>
            </span>
          </a>
        )}

        {/* Pupil mode: name of the teacher's word list */}
        {hasCustomWords && customListName && (
          <div className="fixed bottom-2 right-2 z-[60] px-3 py-1.5 rounded-full bg-slate-700/70 text-white/95 text-[11px] sm:text-xs font-semibold shadow-md backdrop-blur-sm">
            📚 {customListName}
          </div>
        )}

        {/* Game Status Modal */}
        <GameStatus gameWon={gameWon} gameLost={gameLost} word={currentWord.word} onNewGame={startNewGame} language={language} />

        {/* Word Class Info Overlay */}
        <AnimatePresence>
          {wordClassInfo && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.25 }}
              className="fixed inset-0 z-[10000] flex items-center justify-center pointer-events-none"
            >
              <div className="relative backdrop-blur-md border-2 border-white/30 rounded-2xl shadow-2xl px-12 py-12 max-w-lg w-[94vw] text-center pointer-events-auto" style={{ background: '#4D96FFee' }}>
                <button
                  onClick={() => setWordClassInfo(null)}
                  className="absolute top-3 right-3 text-white hover:text-white transition-colors p-1.5 rounded-full hover:bg-white/20 text-3xl font-extrabold"
                  aria-label="Stäng"
                >
                  ✕
                </button>
                <p className="text-5xl font-extrabold text-white mb-4 drop-shadow-md">
                  {getWordClassLabel(wordClassInfo, language)}
                </p>
                <p className="text-xl font-extrabold text-white leading-relaxed drop-shadow-md">
                  {getWordClassDescription(wordClassInfo, language)}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Challenge Suggestion after 3 wins without help */}
        <AnimatePresence>
          {showChallengeSuggestion && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 backdrop-blur-sm"
              onClick={() => { setShowChallengeSuggestion(false); setWinStreak(0); }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8, y: 30 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="bg-background border-2 border-primary/30 rounded-2xl shadow-2xl px-6 sm:px-8 py-6 sm:py-8 max-w-sm w-[90vw] text-center"
                onClick={(e) => e.stopPropagation()}
              >
                <p className="text-3xl mb-2">🏆</p>
                <p className="text-xl sm:text-2xl font-black text-foreground mb-3">
                  {language === "sv" ? "3 rätt i rad!" : language === "en" ? "3 in a row!" : "3 узастопне!"}
                </p>
                <p className="text-sm sm:text-base text-foreground/80 mb-4">
                  {language === "sv" ? "Vill du ha mer utmaning? Prova att:" : language === "en" ? "Want more challenge? Try:" : "Желиш већи изазов? Пробај:"}
                </p>
                <ul className="text-left text-sm sm:text-base text-foreground/90 space-y-2 mb-5">
                  <li className="flex items-start gap-2">
                    <span className="mt-0.5">📚</span>
                    <span>{language === "sv" ? "Byt till svåra ord" : language === "en" ? "Switch to hard words" : "Пребаци на тешке речи"}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-0.5">🔮</span>
                    <span>{language === "sv" ? "Byt till vaga ledtrådar" : language === "en" ? "Switch to vague hints" : "Пробај нејасне наговештаје"}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-0.5">🙈</span>
                    <span>{language === "sv" ? "Ta bort ledtrådar helt" : language === "en" ? "Remove hints entirely" : "Уклони наговештаје"}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-0.5">❤️‍🔥</span>
                    <span>{language === "sv" ? "Minska antal tillåtna fel" : language === "en" ? "Reduce allowed wrong guesses" : "Смањи дозвољене грешке"}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-0.5">🌍</span>
                    <span>{language === "sv" ? "Ha ledtråd på engelska" : language === "en" ? "Read hints in Swedish" : "Читај на шведском"}</span>
                  </li>
                </ul>
                <p className="text-xs text-muted-foreground mb-4">
                  {language === "sv" ? "Ändra i ⚙️ Svårighetsgrad" : language === "en" ? "Change in ⚙️ Difficulty" : "Промени у ⚙️ Тежина"}
                </p>
                <button
                  onClick={() => { setShowChallengeSuggestion(false); setWinStreak(0); }}
                  className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-sm hover:opacity-90 transition-opacity"
                >
                  {language === "sv" ? "Okej, tack!" : language === "en" ? "Got it!" : "Важи!"}
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showBraJobbat && (
            <motion.div
              initial={{ opacity: 0, scale: 0, y: -50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0, y: 50 }}
              transition={{ type: "spring", stiffness: 300, damping: 12, duration: 0.3 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[10000] pointer-events-none"
            >
              <div className="bg-gradient-to-br from-green-400 to-emerald-500 text-white font-black text-4xl sm:text-6xl px-8 sm:px-12 py-6 sm:py-8 rounded-3xl shadow-2xl animate-pulse">
                {language === "sv" ? "BRA JOBBAT!" : language === "en" ? "GREAT JOB!" : "БРАВА!"}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
export default HangmanGame;