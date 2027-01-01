import RoundWordActions from "@/components/RoundWordActions";
import SignRoundBack from "./SignRoundBack";
import { useNewWordUndo } from "@/hooks/useNewWordUndo";
import { cancelSpeech } from "@/utils/speechHelper";
import GameStartChoice from './GameStartChoice';
import {useClueTitleWidth} from '@/hooks/useClueTitleWidth';
import { useGameScreenFit } from '@/hooks/useGameScreenFit';
import {renderLyricGap} from '@/utils/lyricGap';
import { buildingMedia, commonSignTheme, commonSignThemes } from '@/content/media';
import { isWaitingSign } from '@/content/clearSigns';
import { WORD_LEVELS, selectedWordLevels, gameplayWordLevel, wordLevelLabels, type WordLevel, type WordLevelSelection } from '@/utils/wordLevels';
import { createShuffledWordPicker } from '@/utils/shuffledWordPicker';
import {readSharedSignSettings, sharedSelection} from '@/utils/categorySharing';
import {buildCategoryMenu,menuGroupOrder,sharedEditionWords} from '@/content/categoryMenu';
import GameTools from './GameTools';
import LeaveShared from './LeaveShared';
import Feedback, { useFeedbackReady } from '@/components/Feedback';
import { isLaunchEdition, LAUNCH_PATH } from '@/utils/launchEdition';
import { GameAbout } from './GameAbout';
import {isWordSeparator,isWordSolved} from '@/utils/letterInput';
import {ICELANDIC_ORDINARY_ACTIVATION} from '@/content/icelandicOrdinaryActivation';
import {hasIcelandicPilot,icelandicPilotRounds,pilotUsesIcelandicClues,pilotUsesIcelandicWords,type IcelandicPilotMode} from '@/content/icelandicOrdinaryPilot';
import {gameTitles,isLegacyLanguage,gameText} from '@/content/gameLocale';
import type { ContentLanguage } from '@/content/validation';
import {partOfSpeechLabel} from '@/content/grammar';
import {lazy,Suspense} from "react";
const CountryMap=lazy(()=>import("./CountryMap"));
import { useState, useCallback, useEffect, useRef, useId } from "react";
import * as ChallengeDialog from "@radix-ui/react-dialog";
import { createPortal } from "react-dom";
import { ArrowLeft, Maximize2, Minimize2, ZoomIn, Rows3, Type, X, Volume2, VolumeOff, ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import ReactCountryFlag from "@/components/LocalFlag";
import SignLanguageCharacter from "./SignLanguageCharacter";
import ToddlerDragDrop from "./ToddlerDragDrop";
import { motion, AnimatePresence } from "framer-motion";
import { useSystemReducedMotion } from '@/hooks/useSystemReducedMotion';
import { WordData, Difficulty, swedishWords } from "@/data/swedishWords";
import { englishWords } from "@/data/englishWords";
import { serbianWords } from "@/data/serbianWords";
import FlowerDisplay, { FlowerType, PotType, getFlowerColors } from "./FlowerDisplay";
import WordDisplay from "./WordDisplay";
import Keyboard from "./Keyboard";
import GameStatus from "./GameStatus";
import HintCard from "./HintCard";
import HintLanguageSelector from "./HintLanguageSelector";
import CharacterPortrait, { portraitIdForEntry, portraitIdForMedia } from "./CharacterPortrait";
import HintOffer from "./HintOffer";
import { useIsMobile } from "@/hooks/use-mobile";
import SilhouetteHelp from "./SilhouetteHelp";
import TitleFlower from "./TitleFlower";
import SwedishSoundPlay from "@/pages/SwedishSoundPlay";
import BeginnerSoundPlay from "@/pages/BeginnerSoundPlay";
import { beginnerWords } from "@/content/beginnerWords";
import { expressionAnswerLanguage, expressionGroups, hasCommonExpressions } from "@/content/commonExpressions";
import ExpressionPlay from "@/pages/ExpressionPlay";
import ExpressionPicker from "./ExpressionPicker";
import SoundPlayModePicker, {soundCategoryOptions, type SoundCategorySelection} from "./SoundPlayModePicker";
import { readSharedSound } from "@/utils/soundSharing";
import type { PracticeMode as SoundPlayMode } from "@/content/swedishListeningPath";
import WholeGameSearch, { type Destination } from "./WholeGameSearch";
import GameCategorySelector from "./GameCategorySelector";
import DifficultySettings from "./DifficultySettings";
import AutomaticWordLevelNotice from "./AutomaticWordLevelNotice";
import LanguageSelector, { Language } from "./LanguageSelector";
import { transformHintData, HintDifficulty } from "@/utils/hintTransformer";
import { isCountryCategory, getCountryCode, getCountryCoords } from "@/utils/countryFlagHelper";
import { getHintInLanguage, HintLanguage } from "@/utils/hintLanguageHelper";
import { setAudioMuted, isAudioMuted } from "@/utils/audioMute";
import {canUseDragDrop} from "@/utils/dragModePolicy";
import { useAudioFirstVisit } from "@/hooks/useAudioFirstVisit";
import { useSizeSettingsDismiss } from "@/hooks/useSizeSettingsDismiss";
import {publishedWords} from '@/content/runtime';
import {languageOptions,isContentLanguage} from '@/content/languages';
import { automaticMenuLanguage, saveMenuLanguage, savedMenuLanguage, visitorCountry } from '@/utils/menuLanguage';
import LanguageFlagSelector from './LanguageFlagSelector';
import GuessAnnouncer from './GuessAnnouncer';
import { teacherText } from '@/content/teacherLocale';
import { eligibleGameplayWords, levelsForMixedWordClasses, mainGameWordFilter, usesSeparateWordLevels, wordMatchesFilter } from "@/utils/wordSelection";
import { useLetterSounds } from "@/hooks/useLetterSounds";
import WordClassCard from "./WordClassCard";
import { rememberWordClass, wordClassSeen, type ExplanationKey } from "@/content/wordClassCards";
import { isPlayTopic, topicForCategory } from "@/content/playTopicCards";
import { type WordFilter, type WordClass, matchesFilter, thematicCategories, getWordClassLabel, explanationForFilter, extractCategoryName } from "@/utils/wordClassHelper";

import { alphabetFor, emptyWord, exerciseInputLanguage, isGeographyFilterKey, guessLetters } from "@/utils/gameLanguageRules";

// Register custom map images

const DEFAULT_MAX_WRONG = 6;
const DEFAULT_DIFFICULTY: Difficulty = "easy";
const DEFAULT_LANGUAGE: Language = "en";
const SUPER_HARD_MAX_WRONG = 2; // 2 fel tillåtet = 2 blad

type VendorDocument=Document & {webkitFullscreenElement?:Element;msFullscreenElement?:Element;webkitExitFullscreen?:()=>Promise<void>;msExitFullscreen?:()=>Promise<void>};
type VendorElement=HTMLElement & {webkitRequestFullscreen?:()=>Promise<void>;msRequestFullscreen?:()=>Promise<void>};
const fullscreenActive = () => !!(document.fullscreenElement || (document as VendorDocument).webkitFullscreenElement || (document as VendorDocument).msFullscreenElement);
const usesCategoryWordLevels = (filter?: WordFilter): boolean => !!filter && usesSeparateWordLevels(filter);

const getValidLetters = alphabetFor;

interface HangmanGameProps {
  /** Teacher-created word list (from a QR code) – overrides the built-in lists */
  customWords?: WordData[];
  initialMaxWrongGuesses?: number;
  initialWithoutFailure?: boolean;
  initialMistakeSettingsLocked?: boolean;
  initialAllowDifficultyChange?: boolean;
  initialHintDifficulty?: HintDifficulty;
  /** Help near the end of a round. On in the game; a teacher list says itself. */
  initialLetterHelp?: boolean;
  initialSilhouetteHelp?: boolean;
  /** A teacher list where the words do not all have the same kind of clue. */
  mixedClues?: boolean;
  forcedLanguage?: Language;
  forcedHintLanguage?: HintLanguage;
  /** Localized return label supplied by the teacher-sharing route. */
  teacherBackLabel?: string;
  sharedEdition?: 'words' | 'sound' | 'sign-alphabet' | 'sign-common' | 'sign-mixed';
}

function PageScaleSlider({ value, commit, label, onActivity }: {
  value: number; commit: (value: number) => void; label: string; onActivity: () => void;
}) {
  const [preview, setPreview] = useState<number | null>(null);
  const pointer = useRef<number | null>(null);
  const dragGeometry = useRef<{ content: HTMLElement; panel: HTMLElement; x: number; y: number; base: number } | null>(null);
  const frame = useRef<number | null>(null);
  const clearPreview = useCallback(() => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    const drag = dragGeometry.current;
    drag?.content.style.removeProperty("--page-preview-scale");
    drag?.panel.style.removeProperty("--page-preview-panel");
    dragGeometry.current = null;
  }, []);
  useEffect(() => clearPreview, [clearPreview]);
  const shown = preview ?? value;
  return <div className="flex items-center gap-1">
    <input type="range" min={50} max={150} step={1} value={shown} aria-label={label}
      aria-valuetext={shown + "%"} className="w-32 sm:w-40 h-11 cursor-pointer touch-pan-y accent-blue-500"
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0) return;
        const panel = event.currentTarget.closest<HTMLElement>(".size-panel");
        const content = panel?.closest<HTMLElement>(".game-content");
        if (panel && content && panel.offsetWidth) {
          const game = content.getBoundingClientRect();
          const box = panel.getBoundingClientRect();
          const localScale = box.width / panel.offsetWidth;
          if (localScale > 0) dragGeometry.current = { content, panel, base: value,
            x: (box.left - game.left - game.width / 2) / localScale,
            y: (box.top - game.top) / localScale };
        }
        pointer.current = event.pointerId;
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onChange={event => {
        const next = event.currentTarget.valueAsNumber;
        onActivity();
        if (pointer.current === null) commit(next);
        else {
          setPreview(next);
          const drag = dragGeometry.current;
          if (!drag) return;
          if (frame.current !== null) cancelAnimationFrame(frame.current);
          frame.current = requestAnimationFrame(() => {
            frame.current = null;
            const inverse = drag.base / next;
            // Counter the game transform at the panel's original top-left corner.
            drag.panel.style.setProperty("--page-preview-panel",
              `translate(${drag.x * (inverse - 1)}px, ${drag.y * (inverse - 1)}px) scale(${inverse})`);
            drag.content.style.setProperty("--page-preview-scale", String(next / 100));
          });
        }
      }}
      onPointerUp={event => {
        if (pointer.current !== event.pointerId) return;
        pointer.current = null;
        clearPreview();
        commit(event.currentTarget.valueAsNumber);
        setPreview(null);
      }}
      onLostPointerCapture={event => {
        if (pointer.current !== event.pointerId) return;
        pointer.current = null;
        clearPreview();
        setPreview(null);
      }} />
    <span className="text-[7px] sm:text-[9px] font-bold text-blue-600 min-w-[22px] text-center">{shown}%</span>
  </div>;
}

const signAlphabetNextLabels: Record<ContentLanguage, string> = {
  sv: "Nästa",
  en: "Next",
  sr: "Следеће",
  de: "Weiter",
  es: "Siguiente",
  "zh-Hans": "下一个",
  ja: "次へ",
  ko: "다음",
  fr: "Suivant",
  fi: "Seuraava",
  nb: "Neste",
  da: "Næste",
};

const unseenExplanation = (filter: WordFilter, uiLanguage: string): ExplanationKey | null => {
  const topic = filter.type === 'category' && (uiLanguage === 'sv' || uiLanguage === 'en') ? topicForCategory(filter.categoryKey) : null;
  const wordClass = explanationForFilter(filter) ?? topic;
  return wordClass && !wordClassSeen(wordClass) ? wordClass : null;
};

const HangmanGame = ({ customWords, initialMaxWrongGuesses, initialWithoutFailure, initialMistakeSettingsLocked, initialAllowDifficultyChange, initialHintDifficulty, initialLetterHelp, initialSilhouetteHelp, mixedClues, forcedLanguage, forcedHintLanguage, teacherBackLabel, sharedEdition }: HangmanGameProps = {}) => {
  const launchEdition = isLaunchEdition(window.location);
  const feedbackAddress = useFeedbackReady();
  const launchLanguage = (value: Language): Language => launchEdition && value !== 'sv' && value !== 'en' ? 'en' : value;
  const hasCustomWords = !!customWords && customWords.length > 0;
  const signAlphabet = { type: 'category', categoryKey: 'Teckenspråk Alfabet' } as const;
  const signCommon = { type: 'category', categoryKey: 'Teckenspråk Vanliga' } as const;
  const signFilter: WordFilter | undefined = sharedEdition === 'sign-alphabet' ? signAlphabet
    : sharedEdition === 'sign-common' ? signCommon
    : sharedEdition === 'sign-mixed' ? { type: 'multi', selections: [signAlphabet, signCommon] } : undefined;
  const reducedWords = sharedEdition === 'words';
  const availableWords = sharedEdition ? sharedEditionWords : publishedWords;
  const isSharedCategory = (!sharedEdition || reducedWords) && !hasCustomWords && new URLSearchParams(window.location.search).has("category");

  // A practice route (including sign practice) is not itself a pupil assignment.
  // Category shares and actual teacher wordlists are the only pupil contexts.
  // A link to Språklekar is one only when the teacher locked it to the shared exercise.
  const isSharedSound = !hasCustomWords && !signFilter && new URLSearchParams(window.location.search).has("sound");
  const isLockedSound = isSharedSound && new URLSearchParams(window.location.search).get("lock") === "1";
  const isPupilAssignment = hasCustomWords || isSharedCategory || isLockedSound;
  const sharedExercise = isPupilAssignment || !!signFilter;
  const [leavingShared, setLeavingShared] = useState(false);
  const allowDifficultyChange = hasCustomWords ? initialAllowDifficultyChange === true
    : !isSharedCategory || readSharedSignSettings(window.location.search).allowDifficultyChange === true;
  // A teacher's list has the choice between clear and vague clues only when every word came with both.
  const canSwitchCustomClues = hasCustomWords && allowDifficultyChange && !mixedClues &&
    customWords.every(word => !word.randomClue && !!word.vagueHint && word.vagueHint !== word.hint);

  const [pilotMode, setPilotMode] = useState<IcelandicPilotMode | null>(null);
  const icelandicWord = pilotUsesIcelandicWords(pilotMode);
  const icelandicClue = pilotUsesIcelandicClues(pilotMode);
  const shuffledPicker = useRef(createShuffledWordPicker<WordData>());
  const shuffledWordClasses = useRef(createShuffledWordPicker<{ word: string; words: WordData[] }>());

  // Preserve the exact eligible pool; only the order of its words changes.
  const pickWord = useCallback(
    (lang: Language, diff: WordLevelSelection, lastWord?: string, filter?: WordFilter, mode = pilotMode): WordData => {
      if (customWords && customWords.length > 0) {
        const pool = allowDifficultyChange
          ? customWords.filter(word => selectedWordLevels(diff).includes(word.difficulty))
          : customWords;
        return shuffledPicker.current(pool, 'teacher:' + lang, lastWord) ?? emptyWord(lang, selectedWordLevels(diff).includes('hard') ? 'hard' : 'easy');
      }
      if (mode) {
        const wordLanguage = pilotUsesIcelandicWords(mode) ? 'is' : 'sv';
        const selected = selectedWordLevels(diff);
        const pool = icelandicPilotRounds[mode].filter(word =>
          selected.includes(gameplayWordLevel(word, wordLanguage)) && (!filter || wordMatchesFilter(word, filter)));
        return shuffledPicker.current(pool, 'icelandic-pilot:' + mode, lastWord) ?? emptyWord(lang, 'easy');
      }
      const allWords = availableWords(lang);
      const pool = (isSharedCategory && !allowDifficultyChange && filter) || usesCategoryWordLevels(filter)
        ? allWords.filter(word => wordMatchesFilter(word, filter!))
        : eligibleGameplayWords(allWords, diff, lang, filter);
      if (filter?.type === 'multi' && filter.selections.every(item => item.type === 'wordclass')) {
        const groups = filter.selections
          .map(item => ({ word: JSON.stringify(item), words: pool.filter(word => wordMatchesFilter(word, item)) }))
          .filter(group => group.words.length > 0);
        const group = shuffledWordClasses.current(groups, lang);
        if (group) {
          const word = shuffledPicker.current(group.words, 'wordclass:' + lang + ':' + group.word, lastWord);
          if (word) return word;
        }
      }
      return shuffledPicker.current(pool, 'built-in:' + lang, lastWord) ?? emptyWord(lang, selectedWordLevels(diff).includes('hard') ? 'hard' : 'easy');
    },
    [customWords, isSharedCategory, availableWords, allowDifficultyChange, pilotMode],
  );

  const [language, setLanguage] = useState<Language>(() => {
    if (forcedLanguage) return forcedLanguage;
    try {
      // URL override (used by /titel-preview iframes): ?lang=sv|en|sr
      const params = new URLSearchParams(window.location.search);
      const urlLang = params.get("lang");
      if (isContentLanguage(urlLang)) return launchLanguage(urlLang);
    } catch (error) {
      console.warn("Could not read word language from URL", error);
    }
    return launchLanguage(DEFAULT_LANGUAGE);
  });

  // Menus and buttons have their own language ("Menyspråk"); "Ord på" changes the words.
  const [country, setCountry] = useState("");
  const [chosenMenuLanguage, setChosenMenuLanguage] = useState(savedMenuLanguage);
  const uiLanguage = launchLanguage(chosenMenuLanguage ?? automaticMenuLanguage(country, language));
  const changeMenuLanguage = (value: Language) => { setChosenMenuLanguage(value); saveMenuLanguage(value); };

  const [toolActive, setToolActive] = useState(false);
  const [startLanguage, setStartLanguage] = useState<Language | null>(null);
  const [mobileGameSettingsOpen, setMobileGameSettingsOpen] = useState(false);
  const [practicePickerOpen, setPracticePickerOpen] = useState(false);
  const [difficultyPanelOpen, setDifficultyPanelOpen] = useState(false);
  const gameSettingsRowRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!mobileGameSettingsOpen) { setToolActive(false); return; }
    if (toolActive || difficultyPanelOpen || practicePickerOpen) return;
    let timer: ReturnType<typeof setTimeout>;
    const resetTimer = () => {
      clearTimeout(timer);
      timer = setTimeout(() => setMobileGameSettingsOpen(false), 10000);
    };
    const isInside = (target: EventTarget | null) =>
      target instanceof Element && (
        !!gameSettingsRowRef.current?.contains(target) ||
        !!target.closest('[data-radix-popper-content-wrapper], [role="menu"], [role="listbox"], [role="dialog"]')
      );
    const onPointerDown = (event: PointerEvent) => {
      if (isInside(event.target)) resetTimer();
      else setMobileGameSettingsOpen(false);
    };
    const onActivity = (event: Event) => {
      if (isInside(event.target)) resetTimer();
    };
    resetTimer();
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onActivity, true);
    document.addEventListener("input", onActivity, true);
    document.addEventListener("wheel", onActivity, true);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onActivity, true);
      document.removeEventListener("input", onActivity, true);
      document.removeEventListener("wheel", onActivity, true);
    };
  }, [mobileGameSettingsOpen, difficultyPanelOpen, practicePickerOpen, toolActive]);

  const [sharedSounds] = useState(() => isSharedSound
    ? readSharedSound(window.location.search, [...soundCategoryOptions(language), { mode: "beginner" }, ...(hasCommonExpressions(language) ? [{ mode: "expressions" as const }, ...expressionGroups.map(group => ({ mode: "expressions" as const, categoryId: group.id }))] : [])])?.selections ?? [] : []);
  const onlySharedSound = sharedSounds.length === 1 ? sharedSounds[0] : undefined;
  const [soundPlaySelected, setSoundPlaySelected] = useState(sharedEdition === 'sound' || isSharedSound);
  const [soundPlayMode, setSoundPlayMode] = useState<SoundPlayMode>(() =>
    onlySharedSound?.mode ?? (!sharedSounds.length && (sharedEdition === 'sound' || isSharedSound) && (language === 'sv' || language === 'en' || language === 'fi') ? 'course' : 'all'),
  );
  const [soundPlaySelection, setSoundPlaySelection] = useState(0);
  const [soundCategory, setSoundCategory] = useState<{language: Language; mode: SoundPlayMode; id: string} | undefined>(() =>
    onlySharedSound?.categoryId ? { language, mode: onlySharedSound.mode, id: onlySharedSound.categoryId } : undefined);
  const [soundCategorySelections,setSoundCategorySelections]=useState<SoundCategorySelection[]>(() =>
    onlySharedSound?.mode === 'beginner' || onlySharedSound?.mode === 'expressions' ? [] : sharedSounds);
  const expressions = soundPlayMode === 'expressions';
  const [chosenMeaningLanguage, setChosenMeaningLanguage] = useState<Language>();
  const meaningLanguage = expressionAnswerLanguage(language === 'en' ? 'en' : 'sv', chosenMeaningLanguage);
  const soundCategoryId = soundCategory?.language === language && soundCategory.mode === soundPlayMode ? soundCategory.id : undefined;

  const urlLangLocked = (() => {
    if (forcedLanguage) return true;
    try {
      const params = new URLSearchParams(window.location.search);
      const urlLang = params.get("lang");
      return isContentLanguage(urlLang);
    } catch (error) {
      console.warn("Could not check URL language override", error);
      return false;
    }
  })();

  useEffect(()=>{document.documentElement.lang=uiLanguage;document.title=gameTitles[uiLanguage];},[uiLanguage]);
  const manualLanguageChoice = useRef(false);

  // Geo-IP detection: pick the language that matches the visitor's country on every new visit.
  // A previously saved language must not override the current computer's IP location.
  useEffect(() => {
    const controller = new AbortController();

    const languageForCountry = (country: string): Language => {
      const regional=languageOptions.find(l=>l.countryCode===country);
      if(regional)return regional.code;
      if(['AT','CH','LI'].includes(country))return 'de';
      if(['MX','AR','BO','CL','CO','CR','CU','DO','EC','SV','GQ','GT','HN','NI','PA','PY','PE','PR','UY','VE'].includes(country))return 'es';
      if(['BE','LU','MC','BJ','BF','BI','CM','CF','TD','KM','CG','CD','CI','DJ','GA','GN','HT','MG','ML','NE','RW','SN','SC','TG','VU','GF','GP','MQ','RE','YT','NC','PF','PM','BL','MF','WF'].includes(country))return 'fr';
      if(country==='SG')return 'zh-Hans';
      if(country==='KP')return 'ko';
      // Only actual Serbian-speaking countries
      if (["RS", "ME", "BA"].includes(country)) return "sr";
      return "en";
    };

    visitorCountry(controller.signal).then((country) => {
      if (controller.signal.aborted) return;
      setCountry(country);
      setStartLanguage(launchLanguage(languageForCountry(country)));
      if (urlLangLocked || manualLanguageChoice.current) return;
      const geoLang = country ? languageForCountry(country) : null;
      const next = launchLanguage(geoLang ?? DEFAULT_LANGUAGE);
      setLanguage(next);
      if (sharedEdition === 'sound') setSoundPlayMode(next === 'sv' || next === 'en' || next === 'fi' ? 'course' : 'all');
      // Hints follow the same language as the words by default
      setHintLanguage(next);
      setCurrentWord(pickWord(next, DEFAULT_DIFFICULTY, undefined, mainGameWordFilter()));
      setCountryViewMode(null); // Every new round starts with an explicit flag/map choice.
      setGuessedLetters(new Set());
      setWrongGuesses(0);
    });


    return () => controller.abort();
  }, [urlLangLocked]);


  // Mute state for the game UI (shared via localStorage + postMessage)
  const [startDialogOpen, setStartDialogOpen] = useState(false);
  const [muted, setMuted] = useState<boolean>(() => isAudioMuted());
  const firstAudioVisit = useAudioFirstVisit();
  const [audioIntroActive, setAudioIntroActive] = useState(firstAudioVisit);
  const [audioIntroMuted, setAudioIntroMuted] = useState(false);

  // Show the one-time intro until it expires or the player chooses sound.
  // Cancelling the effect also prevents its timer from overriding that choice.
  useEffect(() => {
    if (!audioIntroActive) return;
    const blinkInterval = window.setInterval(() => {
      setAudioIntroMuted((current) => !current);
    }, 900);
    const finishTimeout = window.setTimeout(() => {
      window.clearInterval(blinkInterval);
      setAudioIntroMuted(false);
      setAudioIntroActive(false);
    }, 5000);

    return () => {
      window.clearInterval(blinkInterval);
      window.clearTimeout(finishTimeout);
    };
  }, [audioIntroActive]);

  // Listen for mute commands from parent preview window
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (window.parent !== window &&
          e.origin === window.location.origin &&
          e.source === window.parent &&
          e.data?.type === "set-muted" &&
          typeof e.data.muted === "boolean") {
        const v = e.data.muted;
        setAudioIntroActive(false);
        setAudioMuted(v);
        setMuted(v);
      }
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === "blomkampen.audioMuted") {
        const v = e.newValue === "1";
        setAudioIntroActive(false);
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




  const [wordFilter, setWordFilter] = useState<WordFilter>(() => signFilter ?? mainGameWordFilter());
  const requestedEntry = !customWords && (!sharedEdition || signFilter)
    ? availableWords(language).find(entry => entry.entryId === new URLSearchParams(window.location.search).get('entry')
      && (!signFilter || wordMatchesFilter(entry, wordFilter)))
    : undefined;
  const [difficulty, setDifficulty] = useState<WordLevelSelection>(() => {
    if ((hasCustomWords || isSharedCategory) && allowDifficultyChange) return WORD_LEVELS;
    if (signFilter) {
      return requestedEntry?.difficulty ?? WORD_LEVELS.find(level => eligibleGameplayWords(availableWords(language), level, language, wordFilter).length) ?? DEFAULT_DIFFICULTY;
    }
    return requestedEntry?.difficulty ?? (customWords?.length && !customWords.some(w => w.difficulty === 'easy') ? 'hard' : DEFAULT_DIFFICULTY);
  });

  const [letterHelp, setLetterHelp] = useState(initialLetterHelp ?? !hasCustomWords);
  const [silhouetteHelp, setSilhouetteHelp] = useState(initialSilhouetteHelp ?? !hasCustomWords);
  const drawnClue = useRef<{ word: WordData; level: HintDifficulty } | null>(null);
  const [currentWord, setCurrentWord] = useState<WordData>(() =>
    requestedEntry ?? pickWord(language, difficulty, undefined, wordFilter)
  );
  const [guessedLetters, setGuessedLetters] = useState<Set<string>>(new Set());
  const [wrongGuesses, setWrongGuesses] = useState(0);
  const { playCorrectSound, playWrongSound } = useLetterSounds();

  // Settings state - applied immediately
  const [maxWrongGuesses, setMaxWrongGuesses] = useState(initialMaxWrongGuesses ?? DEFAULT_MAX_WRONG);
  const [isSuperHard, setIsSuperHard] = useState(false);
  const [toddlerMode, setToddlerMode] = useState(false);
  const [toddlerInputMode, setToddlerInputMode] = useState<"drag" | "keyboard" | null>(null);
  const [signAlphabetDragMode, setSignAlphabetDragMode] = useState(true);
  const [wordWithoutFailure, setWordWithoutFailure] = useState(false);
  const [signWithoutFailure, setSignWithoutFailure] = useState(initialWithoutFailure ?? false);
  const [hasSharedMistakeSettings, setHasSharedMistakeSettings] = useState(false);
  const [sharedMistakesLocked, setSharedMistakesLocked] = useState(false);
  const mistakeSettingsLocked = hasCustomWords ? initialMistakeSettingsLocked ?? true : sharedMistakesLocked;
  const [babblarnaMistakes, setBabblarnaMistakes] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const [hintDifficulty, setHintDifficulty] = useState<HintDifficulty>(initialHintDifficulty ?? "easy");
  const [activeHintDifficulty, setActiveHintDifficulty] = useState<HintDifficulty>(initialHintDifficulty ?? "easy");
  const [flowerType, setFlowerType] = useState<FlowerType>("classic");
  const [potType, setPotType] = useState<PotType>("terracotta");
  
  // Hint language (separate from game language)
  const [hintLanguage, setHintLanguage] = useState<HintLanguage>(()=>{if(forcedHintLanguage)return forcedHintLanguage;const support=new URLSearchParams(window.location.search).get('support');return isContentLanguage(support)?launchLanguage(support):language;});
  
  const soundPlayEligible = !hasCustomWords && !isSharedCategory;
  const soundPlay = soundPlayEligible && soundPlaySelected;

  // Bornholmslek is an intentional listen-on-demand activity: no global mute choice.
  useEffect(() => {
    if (!soundPlay) return;
    setAudioIntroActive(false);
    setAudioMuted(false);
    setMuted(false);
  }, [soundPlay]);

  // Automatic level changes are announced without moving the game layout.
  type WordLevelNotice = { levels: WordLevel[]; selections: WordClass[] };
  const [wordLevelNotice, setWordLevelNotice] = useState<WordLevelNotice | null>(null);
  const [pendingWordLevelNotice, setPendingWordLevelNotice] = useState<WordLevelNotice | null>(null);
  const closeWordLevelNotice = useCallback(() => setWordLevelNotice(null), []);
  const [chosenExplanation, setWordClassInfo] = useState<ExplanationKey | null>(null);
  const [, setExplanationsClosed] = useState(0);
  // An activity in Språklekar is explained the first time it is opened. Its own sound waits until the card is closed.
  const soundTopic = !soundPlay || startDialogOpen || !launchEdition || (uiLanguage !== 'sv' && uiLanguage !== 'en') ? null
    : expressions && hasCommonExpressions(language) ? 'commonExpressions' : soundPlayMode;
  // The sign pages open directly, without a choice in the menu.
  const signTopic = soundPlay || startDialogOpen || (uiLanguage !== 'sv' && uiLanguage !== 'en') ? null
    : sharedEdition === 'sign-alphabet' ? 'signAlphabet' : sharedEdition === 'sign-common' ? 'commonSigns' : null;
  const openTopic = soundTopic ?? signTopic;
  const wordClassInfo = chosenExplanation ?? (isPlayTopic(openTopic) && !wordClassSeen(openTopic) ? openTopic : null);
  const closeWordClassInfo = useCallback(() => {
    if (wordClassInfo) rememberWordClass(wordClassInfo);
    setExplanationsClosed(count => count + 1);
    setWordClassInfo(null);
    setWordLevelNotice(pendingWordLevelNotice);
    setPendingWordLevelNotice(null);
  }, [pendingWordLevelNotice, wordClassInfo]);
  
  // "BRA JOBBAT!" feedback popup
  const [showBraJobbat, setShowBraJobbat] = useState(false);
  
  // Win streak tracking (without using extra help)
  const [winStreak, setWinStreak] = useState(0);
  const [usedExtraHelp, setUsedExtraHelp] = useState(false);
  const [showChallengeSuggestion, setShowChallengeSuggestion] = useState(false);
  
  // Zoom/scale control for the entire game view
  const [viewScale, setViewScale] = useState(90);
  const [viewAuto, setViewAuto] = useState(true);
  const [soundAuto, setSoundAuto] = useState(true);
  const [zoomInput, setZoomInput] = useState<string | null>(null);
  
  // Sound play keeps its own scale; ordinary word-game zoom is preserved.
  const [soundPlayScale, setSoundPlayScale] = useState(100);
  const smallScreenQuery = '(max-width: 767px)';
  const landscapeClueQuery = '(min-width: 768px) and (min-height: 500px) and (orientation: landscape)';
  const [landscapeClue, setLandscapeClue] = useState(() => window.matchMedia(landscapeClueQuery).matches);
  useEffect(() => {
    const media = window.matchMedia(landscapeClueQuery);
    const update = () => setLandscapeClue(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [landscapeClueQuery]);
  const [smallScreen, setSmallScreen] = useState(() => window.matchMedia(smallScreenQuery).matches);
  useEffect(() => {
    const media = window.matchMedia(smallScreenQuery);
    const update = () => setSmallScreen(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [smallScreenQuery]);
  const separateSoundScale = soundPlay;
  const manualViewScale = separateSoundScale ? soundPlayScale : viewScale;
  const autoView = separateSoundScale ? soundAuto : viewAuto;
  const activeScaleRef = useRef(manualViewScale);
  const setActiveViewScale = useCallback((value: number | ((previous: number) => number)) => {
    const next = typeof value === 'function' ? value(activeScaleRef.current) : value;
    activeScaleRef.current = next;
    if (separateSoundScale) { setSoundAuto(false); setSoundPlayScale(next); }
    else { setViewAuto(false); setViewScale(next); }
  }, [separateSoundScale]);
  const enableAutoView = () => {
    setZoomInput(null);
    if (separateSoundScale) setSoundAuto(true);
    else setViewAuto(true);
  };

  // Keep gameplay mounted normally: fade the new view without delaying audio cleanup.
  const reduceMotion = useSystemReducedMotion();
  const gameContentRef = useRef<HTMLDivElement>(null);
  const gameFrameRef = useRef<HTMLDivElement>(null);
  useClueTitleWidth(gameContentRef, `${language}:${soundPlay}:${hasCustomWords}`);
  const canonicalCategory = extractCategoryName(currentWord.category);
  const isSignAlphabet = canonicalCategory === "Teckenspråk Alfabet";
  const tabletQuery = '(pointer: coarse) and (min-width: 700px) and (min-height: 650px) and (max-width: 1440px), (pointer: fine) and (min-width: 900px) and (min-height: 500px)';
  const [tabletViewport,setTabletViewport] = useState(()=>window.matchMedia?.(tabletQuery).matches ?? false);
  useEffect(()=>{
    const query=window.matchMedia?.(tabletQuery);
    if (!query) return;
    const update=()=>setTabletViewport(query.matches);
    update();
    query.addEventListener?.('change',update);
    return ()=>query.removeEventListener?.('change',update);
  },[tabletQuery]);
  const tabletSignLayout=tabletViewport && isSignAlphabet && !!toddlerInputMode && !soundPlay;
  const [signAnswerTarget,setSignAnswerTarget]=useState<HTMLDivElement|null>(null);
  const fitLayout = soundPlay ? soundPlayMode : isSignAlphabet
    ? `sign-alphabet:${tabletSignLayout ? "tablet:" : ""}${toddlerInputMode ?? (signAlphabetDragMode ? "drag" : "keyboard")}`
    : "word";
  const screenFit = useGameScreenFit(gameFrameRef, gameContentRef, `${fitLayout}:${language}`, soundPlay ? "sound" : "word");
  const activeViewScale = autoView ? screenFit.autoScale : manualViewScale;
  activeScaleRef.current = activeViewScale;
  const previousSoundPlay = useRef(soundPlay);
  useEffect(() => {
    if (previousSoundPlay.current === soundPlay) return;
    previousSoundPlay.current = soundPlay;
    const content = gameContentRef.current;
    if (reduceMotion || !content?.animate) return;
    const transition = content.animate(
      [{ opacity: 0.65 }, { opacity: 1 }],
      { duration: 280, easing: "ease-out" }
    );
    return () => transition.cancel();
  }, [soundPlay, reduceMotion]);

  // Fullscreen state
  const [isFullscreen, setIsFullscreen] = useState(fullscreenActive);
  const [confirmFullscreenExit, setConfirmFullscreenExit] = useState(false);
  
  const toggleFullscreen = useCallback(async () => {
    try {
      if (!fullscreenActive()) {
        // Enter fullscreen
        const elem = document.documentElement;
        if (elem.requestFullscreen) {
          await elem.requestFullscreen();
        } else if ((elem as VendorElement).webkitRequestFullscreen) {
          await (elem as VendorElement).webkitRequestFullscreen();
        } else if ((elem as VendorElement).msRequestFullscreen) {
          await (elem as VendorElement).msRequestFullscreen();
        }
      } else {
        // Exit fullscreen
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if ((document as VendorDocument).webkitExitFullscreen) {
          await (document as VendorDocument).webkitExitFullscreen();
        } else if ((document as VendorDocument).msExitFullscreen) {
          await (document as VendorDocument).msExitFullscreen();
        }
      }
    } catch (err) {
      console.warn('Fullscreen not supported', err);
    }
  }, []);
  
  // Listen for fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(fullscreenActive());
      setConfirmFullscreenExit(false);
      // Refit Bornholmslek on entry AND exit, even after a manual zoom choice.
      // Keep the ordinary game and stored manual scale untouched.
      if (soundPlay && window.innerWidth >= 768 && window.innerHeight >= 500) setSoundAuto(true);
    };
    
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);
    
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange);
    };
  }, [soundPlay]);
  
  // Temporary indicator state for size controls
  const [activeIndicator, setActiveIndicator] = useState<'page' | 'rows' | 'letters' | null>(null);
  const indicatorTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [sizeMenuOpen, setSizeMenuOpen] = useState(false);
  const sizePanelId = useId();
  const sizeMenuTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [sizeButtonVisible, setSizeButtonVisible] = useState(true);
  const [countryViewMode, setCountryViewMode] = useState<"flag" | "map" | null>(null);
  // Cities always use their exact map point, independently of the country's choice.
  const isCityQuestion = currentWord.geoEntityId?.startsWith('capital:') || currentWord.geoEntityId?.startsWith('city:');
  const isGeographyQuestion = !!currentWord.geoEntityId || isCountryCategory(currentWord.category);
  const geographyViewMode = isCityQuestion ? "map" : countryViewMode;
  const [countryVisible, setCountryVisible] = useState(true);
  const [showFlagEnlarged, setShowFlagEnlarged] = useState(false);


  // Share the initial idle timer with later interactions so an older deadline
  // cannot close a freshly opened or adjusted panel.
  useEffect(() => {
    sizeMenuTimeoutRef.current = setTimeout(() => {

      setSizeButtonVisible(false);
      setSizeMenuOpen(false);
    }, 30000);
    return () => {
      if (sizeMenuTimeoutRef.current) clearTimeout(sizeMenuTimeoutRef.current);
    };
  }, []);
  
  const resetSizeMenuTimeout = () => {
    if (sizeMenuTimeoutRef.current) clearTimeout(sizeMenuTimeoutRef.current);
    sizeMenuTimeoutRef.current = setTimeout(() => {
      setActiveIndicator(null);
      setSizeMenuOpen(false);
      setSizeButtonVisible(false);
    }, 30000);
  };

  const dismissSizeSettings = useCallback(() => {
    if (sizeMenuTimeoutRef.current) clearTimeout(sizeMenuTimeoutRef.current);
    if (indicatorTimeoutRef.current) clearTimeout(indicatorTimeoutRef.current);
    setSizeMenuOpen(false);
    setActiveIndicator(null);
    setSizeButtonVisible(false);
  }, []);
  const { panelRef: sizePanelRef, leftTriggerRef } = useSizeSettingsDismiss(sizeMenuOpen, dismissSizeSettings);

  const toggleSizeSettings = () => {
    if (sizeMenuOpen) {
      dismissSizeSettings();
    } else {
      setSizeMenuOpen(true);
      setSizeButtonVisible(true);
      resetSizeMenuTimeout();
    }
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
  
  // A decision belongs to this exact round, including repeated words after a reset.
  const [silhouetteDecision, setSilhouetteDecision] = useState<{ word: WordData; status: "revealed" | "dismissed" } | null>(null);

  // Store original settings before help offer changes them
  const [originalShowHint, setOriginalShowHint] = useState<boolean | null>(null);
  const [originalHintDifficulty, setOriginalHintDifficulty] = useState<HintDifficulty | null>(null);
  
  const inputLanguage = exerciseInputLanguage(currentWord, language);
  const answerLanguage = icelandicWord ? 'is' : inputLanguage;
  const isEmptyWord = currentWord.word.length === 0;
  const keepAnswerTogether = currentWord.categoryIds?.includes("hogskoleprovet-sv") ||
    Array.from(currentWord.word.normalize("NFC")).length > 24;
  const correctLetters = new Set([...guessedLetters].filter(letter => guessLetters(letter,answerLanguage).some(candidate=>currentWord.word.includes(candidate))));
  const hasWordsAtLevel = (level: typeof WORD_LEVELS[number]) => customWords?.length
    ? customWords.some(word => word.difficulty === level)
    : pilotMode ? icelandicPilotRounds[pilotMode].some(word =>
      wordMatchesFilter(word, wordFilter) && gameplayWordLevel(word, icelandicWord ? 'is' : 'sv') === level)
    : eligibleGameplayWords(availableWords(language), level, language, wordFilter).length > 0;
  const gameWon = isWordSolved(currentWord.word,guessedLetters);
  // Drag & drop is available ONLY for Babblarna and fingerspelling letters.
  const dragEligible = canUseDragDrop(canonicalCategory);
  const isSignCategory = isSignAlphabet || canonicalCategory === "Teckenspråk Vanliga";
  const babblarnaWithoutFailure = canonicalCategory === "Babblarna" && !babblarnaMistakes;
  const useSharedMistakeMode = initialWithoutFailure !== undefined || initialMistakeSettingsLocked !== undefined || hasSharedMistakeSettings;
  const useNoMistakesToggle = isSignCategory || useSharedMistakeMode;
  // Per-word detection: is this specific word from a special (toddler) category?
  const specialCategoryNames = ["Babblarna", "Teckenspråk Vanliga", "Teckenspråk Alfabet", "TemaSkola", "PassarAlder1-3"];
  const buildingId = currentWord.exerciseType === 'building-image' ? (currentWord.requiredMediaId ?? currentWord.entryId?.replace(/\.[^.]+$/, '')) : undefined;
  const buildingImage = buildingId ? buildingMedia[buildingId] : undefined;
  const characterId = portraitIdForMedia(currentWord.requiredMediaId) ?? (currentWord.exerciseType === "character-image" ? portraitIdForEntry(currentWord.entryId) : undefined);
  const isCurrentWordSpecial = specialCategoryNames.includes(canonicalCategory);
  const useWordMistakeMode = !isCurrentWordSpecial && !useSharedMistakeMode;
  const withoutFailure = useNoMistakesToggle ? signWithoutFailure
    : useWordMistakeMode ? wordWithoutFailure : babblarnaWithoutFailure;
  // Babblarna only counts mistakes when explicitly enabled.
  const gameLost = !isEmptyWord && (!withoutFailure && (isSignCategory || canonicalCategory === "Babblarna" || !isCurrentWordSpecial)) && wrongGuesses >= maxWrongGuesses;
  const gameOver = isEmptyWord || gameWon || gameLost;
  const remainingGuesses = maxWrongGuesses - wrongGuesses;
  const silhouetteStatus = silhouetteDecision?.word === currentWord ? silhouetteDecision.status : "pending";
  const canUseSilhouette = !!currentWord.silhouetteId && silhouetteHelp && !toddlerMode && !withoutFailure && !gameOver;
  const showSilhouetteOffer = canUseSilhouette && remainingGuesses === 1 && silhouetteStatus === "pending";
  const showSilhouette = canUseSilhouette && silhouetteStatus === "revealed";

  const handleGuess = useCallback((letter: string) => {
    const variants=guessLetters(letter,answerLanguage);
    if (gameOver || (dragEligible && !toddlerInputMode) || variants.every(candidate=>guessedLetters.has(candidate))) return;
    // Continuing to guess declines the visible offer for this word.
    if (showHintOffer) {
      setShowHintOffer(false);
      setHintOfferShown(true);
    }
    if (withoutFailure && !variants.some(candidate=>currentWord.word.includes(candidate))) {
      setGuessedLetters(prev => new Set([...prev, ...variants]));
      return;
    }
    if (showSilhouetteOffer) setSilhouetteDecision({ word: currentWord, status: "dismissed" });
    const newGuessed = new Set([...guessedLetters, ...variants]);
    setGuessedLetters(newGuessed);
    if (variants.some(candidate=>currentWord.word.includes(candidate))) {
      playCorrectSound();
    } else {
      playWrongSound();
      setWrongGuesses(prev => prev + 1);
    }
  }, [gameOver, toddlerMode, toddlerInputMode, guessedLetters, currentWord.word, answerLanguage, playCorrectSound, playWrongSound, withoutFailure, isSignCategory, isSignAlphabet, dragEligible, showHintOffer, showSilhouetteOffer, currentWord]);
  const captureRound = () => ({
    currentWord, guessedLetters: new Set(guessedLetters), wrongGuesses,
    countryViewMode, countryVisible, showFlagEnlarged, silhouetteDecision,
    hintOfferShown, showHintOffer, showHint, hintDifficulty, activeHintDifficulty,
    originalShowHint, originalHintDifficulty, usedExtraHelp, winStreak,
    showChallengeSuggestion, showBraJobbat, gameWon, gameLost,
  });
  const newWordUndo = useNewWordUndo<ReturnType<typeof captureRound>>(JSON.stringify([
    language, difficulty, wordFilter, soundPlay, soundPlayMode, hintLanguage,
    maxWrongGuesses, toddlerMode, toddlerInputMode, signAlphabetDragMode,
    signWithoutFailure, babblarnaMistakes, wordWithoutFailure, isSuperHard, customWords,
  ]));
  const skipRestoredOutcome = useRef(false);
  const startNewGame = useCallback(() => {
    newWordUndo.clear();
    cancelSpeech();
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
    setCountryViewMode(null); // Every new round starts with an explicit flag/map choice.
    setGuessedLetters(new Set());
    setWrongGuesses(0);
    setHintOfferShown(false);
    setShowHintOffer(false);
    setCountryVisible(true);
    setShowFlagEnlarged(false);
    setActiveHintDifficulty(nextHintDifficulty);
    setUsedExtraHelp(false);

    // Keep the chosen input mode (drag/keyboard) – user changes it manually via back arrow
  }, [language, difficulty, wordFilter, originalShowHint, originalHintDifficulty, hintDifficulty, currentWord.word, pickWord, newWordUndo.clear]);
  
  const handleUndoNewWord = () => {
    const previous = newWordUndo.take();
    if (previous) {
      cancelSpeech();
      skipRestoredOutcome.current = gameWon !== previous.gameWon || gameLost !== previous.gameLost;
      setCurrentWord(previous.currentWord);
      setGuessedLetters(previous.guessedLetters);
      setWrongGuesses(previous.wrongGuesses);
      setCountryViewMode(previous.countryViewMode);
      setCountryVisible(previous.countryVisible);
      setShowFlagEnlarged(previous.showFlagEnlarged);
      setSilhouetteDecision(previous.silhouetteDecision);
      setHintOfferShown(previous.hintOfferShown);
      setShowHintOffer(previous.showHintOffer);
      setShowHint(previous.showHint);
      setHintDifficulty(previous.hintDifficulty);
      setActiveHintDifficulty(previous.activeHintDifficulty);
      setOriginalShowHint(previous.originalShowHint);
      setOriginalHintDifficulty(previous.originalHintDifficulty);
      setUsedExtraHelp(previous.usedExtraHelp);
      setWinStreak(previous.winStreak);
      setShowChallengeSuggestion(previous.showChallengeSuggestion);
      setShowBraJobbat(previous.showBraJobbat);
      return;
    }
  };

  const handleNewWord = () => {
    const previousRound = captureRound();
    startNewGame();
    newWordUndo.remember(previousRound);
  };

  // Check if we should show hint offer (when 2 guesses remaining)
  const shouldOfferHelp = remainingGuesses === 2 && !hintOfferShown && !gameOver;
  
  // Determine what type of help to offer based on current settings
  const getHintOfferType = (): "showHint" | "easyHint" | "revealLetter" => {
    // A teacher has chosen the clue; only a letter can be given there.
    if (hasCustomWords) return "revealLetter";
    if (!showHint) return "showHint";
    if (activeHintDifficulty === "hard") return "easyHint";
    return "revealLetter"; // Easy mode - offer to reveal a letter
  };
  const hintOfferType = getHintOfferType();
  
  // Count empty answer fields, including repeated letters, just like WordDisplay.
  const emptyLetterFields = Array.from(currentWord.word.normalize("NFC"))
    .filter(letter => !isWordSeparator(letter) && !guessedLetters.has(letter)).length;
  const canOfferCurrentHelp = hintOfferType !== "revealLetter" || letterHelp && emptyLetterFields > 2;
  const shouldShowOffer = shouldOfferHelp && canOfferCurrentHelp;
  const letterHintVisible = showHintOffer && canOfferCurrentHelp && remainingGuesses === 2 && !gameOver && !showSilhouette;
  const isNarrowScreen = useIsMobile();
  const centeredLetterHint = isNarrowScreen && !toddlerMode && !soundPlay
    && hintOfferType === "revealLetter" && letterHintVisible;

  const dismissHintOffer = () => {
    setShowHintOffer(false);
    setHintOfferShown(true);
  };

  // Trigger hint offer when conditions are met
  useEffect(() => {
    if (shouldShowOffer && !showHintOffer) {
      setShowHintOffer(true);
    }
  }, [shouldShowOffer, showHintOffer]);

  // Restoring a completed round must not count its win or loss a second time.
  // Track win streak without extra help
  useEffect(() => {
    if (skipRestoredOutcome.current) { skipRestoredOutcome.current = false; return; }
    if (gameWon) {
      if (!usedExtraHelp) {
        setWinStreak(prev => {
          const newStreak = prev + 1;
          if (newStreak >= 3 && !hasCustomWords) {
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
  }, [gameWon, gameLost, hasCustomWords]);

  const handleHintOfferAccept = useCallback(() => {
    if (gameOver || !canOfferCurrentHelp) return;
    if (!hasCustomWords && !showHint) {
      // No hints mode -> show easy hints (save original)
      if (originalShowHint === null) {
        setOriginalShowHint(showHint);
        setOriginalHintDifficulty(hintDifficulty);
      }
      setShowHint(true);
      setHintDifficulty("easy");
      setActiveHintDifficulty("easy");
    } else if (!hasCustomWords && activeHintDifficulty === "hard") {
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
        .filter(letter => !isWordSeparator(letter) && !guessedLetters.has(letter));
      
      if (unguessedLetters.length > 0) {
        const randomLetter = unguessedLetters[Math.floor(Math.random() * unguessedLetters.length)];
        setGuessedLetters(prev => new Set([...prev, randomLetter]));
      }
    }
    setShowHintOffer(false);
    setHintOfferShown(true);
    setUsedExtraHelp(true);
  }, [showHint, activeHintDifficulty, hintDifficulty, currentWord.word, guessedLetters, originalShowHint, originalHintDifficulty, gameOver, canOfferCurrentHelp, hasCustomWords]);

  const handleHintDifficultyChange = useCallback((newDifficulty: HintDifficulty) => {
    if (hasCustomWords && !canSwitchCustomClues) return;
    setHintDifficulty(newDifficulty);
    setActiveHintDifficulty(newDifficulty);
  }, [hasCustomWords, canSwitchCustomClues]);

  // Update maxWrongGuesses without resetting the current word
  const handleMaxWrongChange = useCallback((newMax: number) => {
    if (mistakeSettingsLocked) return;
    setMaxWrongGuesses(newMax);
    setIsSuperHard(false); // Disable super hard when manually changing
    // If the player already has more wrong guesses than the new max, keep playing
    // The game will end naturally on the next wrong guess
  }, [mistakeSettingsLocked]);

  // Toggle super hard mode
  const handleSuperHardToggle = useCallback(() => {
    if (hasCustomWords || mistakeSettingsLocked || isSharedCategory || usesCategoryWordLevels(wordFilter)) return;
    const newSuperHard = !isSuperHard;
    setIsSuperHard(newSuperHard);
    setMaxWrongGuesses(newSuperHard ? SUPER_HARD_MAX_WRONG : DEFAULT_MAX_WRONG);
    setDifficulty("hard"); // Super hard always uses hard words
    setCurrentWord(pickWord(language, "hard", undefined, wordFilter));
    setCountryViewMode(null); // Every new round starts with an explicit flag/map choice.
    setGuessedLetters(new Set());
    setWrongGuesses(0);
    setActiveHintDifficulty(hintDifficulty);
  }, [isSuperHard, language, wordFilter, hintDifficulty, hasCustomWords, mistakeSettingsLocked]);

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
      setCountryViewMode(null); // Every new round starts with an explicit flag/map choice.
      setGuessedLetters(new Set());
      setWrongGuesses(0);
      setActiveHintDifficulty("easy");
    }
  }, [language]);

  // Reset game when difficulty changes
  const handleDifficultyChange = useCallback((newDifficulty: WordLevelSelection) => {
    if (!allowDifficultyChange || usesCategoryWordLevels(wordFilter)) return;
    setWordLevelNotice(null);
    setPendingWordLevelNotice(null);
    setDifficulty(newDifficulty);
    setIsSuperHard(false);
    setToddlerMode(false);
    const nextFilter=wordFilter; // Keep an explicit category; never silently broaden an empty pool.
    setWordFilter(nextFilter);
    setCurrentWord(pickWord(language, newDifficulty, undefined, nextFilter));
    setCountryViewMode(null); // Every new round starts with an explicit flag/map choice.
    setGuessedLetters(new Set());
    setWrongGuesses(0);
    setActiveHintDifficulty(hintDifficulty);
  }, [language, wordFilter, hintDifficulty, allowDifficultyChange, pickWord]);

  // Reset game when language changes
  const handleLanguageChange = useCallback((newLanguage: Language, nextPilot: IcelandicPilotMode | null = null) => {
    if (launchEdition && newLanguage !== 'sv' && newLanguage !== 'en') return;
    manualLanguageChoice.current = true;
    setWordLevelNotice(null);
    setPendingWordLevelNotice(null);
    cancelSpeech();
    newWordUndo.clear();
    setPilotMode(nextPilot);
    setLanguage(newLanguage);
    setSoundCategory(undefined); setSoundCategorySelections([]);
    // A language with no reviewed beginner bank must not inherit an unplayable mode.
    setSoundPlayMode(mode => mode === "beginner" && beginnerWords[newLanguage]?.length !== 50 || mode === "expressions" && !hasCommonExpressions(newLanguage) ? "all" : mode);
    // Hints follow the words language ("Ord på") by default
    setHintLanguage(newLanguage);
    // A language selection starts a fresh round. Preserve filters only when playable.
    let nextFilter=wordFilter, nextDifficulty=difficulty;
    if(!isSharedCategory && !availableWords(newLanguage).some(word => wordMatchesFilter(word, nextFilter)))nextFilter=mainGameWordFilter();
    if(!eligibleGameplayWords(availableWords(newLanguage),nextDifficulty,newLanguage,nextFilter).length)nextDifficulty=WORD_LEVELS.find(level=>eligibleGameplayWords(availableWords(newLanguage),level,newLanguage,nextFilter).length)??'easy';
    if (nextPilot) {
      nextFilter = mainGameWordFilter();
      nextDifficulty = 'easy';
    }
    setWordFilter(nextFilter);setDifficulty(nextDifficulty);
    setCurrentWord(pickWord(newLanguage,nextDifficulty,undefined,nextFilter,nextPilot));
    setCountryViewMode(null); // Every new round starts with an explicit flag/map choice.
    setToddlerMode(false);setToddlerInputMode(null);
    setHintOfferShown(false);setShowHintOffer(false);setOriginalShowHint(null);setOriginalHintDifficulty(null);
    setUsedExtraHelp(false);setWinStreak(0);setShowChallengeSuggestion(false);setShowBraJobbat(false);
    setShowFlagEnlarged(false);setCountryVisible(true);
    const url=new URL(window.location.href);url.searchParams.set('lang',newLanguage);url.searchParams.delete('entry');url.searchParams.delete('concept');url.searchParams.delete('mode');url.searchParams.delete('support');window.history.replaceState(null,'',url);
    setGuessedLetters(new Set());
    setWrongGuesses(0);
    setActiveHintDifficulty(hintDifficulty);
    // Show size adjustment button on language change
    setSizeButtonVisible(true);
    setSizeMenuOpen(false);
    if (sizeMenuTimeoutRef.current) clearTimeout(sizeMenuTimeoutRef.current);
    sizeMenuTimeoutRef.current = setTimeout(() => {

      setSizeButtonVisible(false);
      setSizeMenuOpen(false);
    }, 30000);
  }, [difficulty, wordFilter, hintDifficulty, isSharedCategory, pickWord, newWordUndo.clear]);

  // The pilot uses reviewed Swedish/Icelandic pairs and the ordinary Swedish UI.
  const offerPilot = !launchEdition && hasIcelandicPilot && !sharedExercise && !soundPlay;
  const pilotWordChoice = offerPilot ? {
    selected: icelandicWord,
    onSelect: () => handleLanguageChange('sv', icelandicClue ? 'is-is' : 'is-sv'),
  } : undefined;
  const changePilotClue = (nextMode: IcelandicPilotMode | null) => {
    if (nextMode === pilotMode) return;
    const queue = nextMode ? icelandicPilotRounds[nextMode] : availableWords('sv');
    const sameRound = queue.find(word => word.entryId === currentWord.entryId);
    if (!sameRound || !wordMatchesFilter(sameRound, wordFilter) ||
        !selectedWordLevels(difficulty).includes(gameplayWordLevel(sameRound, icelandicWord ? 'is' : 'sv'))) {
      handleLanguageChange('sv', nextMode);
      return;
    }

    cancelSpeech();
    newWordUndo.clear();
    setPilotMode(nextMode);
    setCurrentWord(sameRound);
  };
  const pilotClueChoice = offerPilot && language === 'sv' ? {
    selected: icelandicClue,
    onlyAvailable: icelandicWord,
    onSelect: () => changePilotClue(icelandicWord ? 'is-is' : 'sv-is'),
  } : undefined;
  const changeSoundLanguage = (value: Language) => {
    setMobileGameSettingsOpen(false);
    if (value === language) return;
    handleLanguageChange(value);
    setHintLanguage(hintLanguage);
    // Vanliga uttryck goes on in the new language, with the same group of phrases.
    if (expressions && hasCommonExpressions(value)) { if (soundCategoryId) setSoundCategory({ language: value, mode: "expressions", id: soundCategoryId }); return; }
    setSoundPlayMode(value === "sv" || value === "en" || value === "fi" ? "course" : "all");
  };
  // The language of the meaning (the owner's decision 29 December 2026): choosing the language of the phrases makes the two change places.
  const changeMeaningLanguage = (value: Language) => {
    setChosenMeaningLanguage(value);
    if (value === language) changeSoundLanguage(meaningLanguage);
  };

  const handleHintLanguageChange = (next: HintLanguage) => {
    if (launchEdition && next !== 'sv' && next !== 'en') return;
    if (icelandicWord && next !== 'sv') return;
    if (icelandicClue) changePilotClue(icelandicWord ? 'is-sv' : null);
    setHintLanguage(next);
  };

  const commonSignsSelected = !hasCustomWords && wordFilter.type === 'category' &&
    (wordFilter.categoryKey === signCommon.categoryKey ||
      wordFilter.categoryKey === 'id:legacy-5465636b656e737072c3a56b2056616e6c696761');
  const availableSignThemes = commonSignsSelected
    // A theme needs a few signs to choose between.
    ? new Set(commonSignThemes.filter(theme => availableWords(language).filter(word => word.exerciseType === 'swedish-sign' && !isWaitingSign(word) && commonSignTheme(word.word) === theme).length > 2))
    : null;

  // Handle word filter change
  const handleWordFilterChange = useCallback((selection: WordFilter, keepSignSettings = false) => {
    const newFilter = mainGameWordFilter(selection);
    setWordFilter(newFilter);
    const words = availableWords(language);
    const matchingLevels = allowDifficultyChange ? levelsForMixedWordClasses(words, difficulty, language, newFilter) : difficulty;
    const nextDifficulty: WordLevelSelection = pilotMode ? 'easy'
      : eligibleGameplayWords(words, matchingLevels, language, newFilter).length ? matchingLevels
      : WORD_LEVELS.find(level => eligibleGameplayWords(words, level, language, newFilter).length) ?? difficulty;
    const previousLevels = selectedWordLevels(difficulty);
    const addedLevels = selectedWordLevels(nextDifficulty).filter(level =>
      !previousLevels.includes(level));
    if (addedLevels.length) {
      const includedClasses = newFilter.type === 'wordclass'
        ? (!eligibleGameplayWords(words, difficulty, language, newFilter).length
          && eligibleGameplayWords(words, nextDifficulty, language, newFilter).length
          ? [newFilter.wordClass] : [])
        : newFilter.type === 'multi'
          ? newFilter.selections.flatMap(item =>
            item.type === 'wordclass' && !eligibleGameplayWords(words, difficulty, language, item).length
              && eligibleGameplayWords(words, nextDifficulty, language, item).length
              ? [item.wordClass] : [])
          : [];
      const notice = { levels: addedLevels, selections: includedClasses };
      if (!keepSignSettings && unseenExplanation(newFilter, uiLanguage)) {
        setPendingWordLevelNotice(notice);
        setWordLevelNotice(null);
      } else {
        setPendingWordLevelNotice(null);
        setWordLevelNotice(notice);
      }
    } else {
      setPendingWordLevelNotice(null);
      setWordLevelNotice(null);
    }
    setDifficulty(nextDifficulty);
    setCurrentWord(pickWord(language, nextDifficulty, undefined, newFilter));
    setCountryViewMode(null); // Every new round starts with an explicit flag/map choice.
    setGuessedLetters(new Set());
    setWrongGuesses(0);
    setActiveHintDifficulty(hintDifficulty);
    if (keepSignSettings) return;
    // Sign exercises use the normal game, with an explicit no-fail option.
    setBabblarnaMistakes(false);
    setSignAlphabetDragMode(true);
    if (!hasSharedMistakeSettings) setSignWithoutFailure(false);
    const specialKeys = ["Babblarna"];
    const hasSpecial = (f: WordFilter): boolean => {
      if (f.type === "category") return specialKeys.includes(f.categoryKey);
      if (f.type === "multi") return f.selections.some(s => s.type === "category" && specialKeys.includes(s.categoryKey));
      return false;
    };
    const isSpecialFilter = hasSpecial(newFilter);
    const wasSpecialFilter = hasSpecial(wordFilter);
    if (isSpecialFilter) {
      setToddlerMode(true);
      setToddlerInputMode(null); // Require an explicit start for each category selection
    } else {
      setToddlerMode(false);
      setToddlerInputMode(null);
    }
    // Detect country category and show picker
    const isCountryFilter = (f: WordFilter): boolean => {
      if (f.type === "category") return isGeographyFilterKey(f.categoryKey);
      if (f.type === "multi") return f.selections.some(s => isCountryFilter(s));
      return false;
    };
    if (isCountryFilter(newFilter)) {
      setCountryViewMode(null); // Show picker
      setCountryVisible(true);
    }
    // The explanation comes the first time only, and stays until the child closes it.
    setWordClassInfo(unseenExplanation(newFilter, uiLanguage));
  }, [language, difficulty, hintDifficulty, toddlerInputMode, toddlerMode, wordFilter, hasSharedMistakeSettings, pilotMode, pickWord, allowDifficultyChange, availableWords]);

  // Apply a shared menu selection once through the same path as a menu click.
  const sharedSelectionApplied = useRef(false);
  const [invalidSharedSelection, setInvalidSharedSelection] = useState(false);
  useEffect(() => {
    if ((sharedEdition && !reducedWords) || hasCustomWords || sharedSelectionApplied.current) return;
    sharedSelectionApplied.current = true;
    try {
      const groups = buildCategoryMenu(language, reducedWords);
      const filter = sharedSelection(window.location.search, menuGroupOrder.flatMap(group => groups[group]), reducedWords);
      if (filter) {
        handleWordFilterChange(filter);
        const settings = readSharedSignSettings(window.location.search);
        if (settings.withoutFailure !== undefined || settings.maxWrong !== undefined) {
          setHasSharedMistakeSettings(true);
          setSharedMistakesLocked(settings.locked === true);
          if (settings.withoutFailure !== undefined) setSignWithoutFailure(settings.withoutFailure);
          if (settings.maxWrong !== undefined) setMaxWrongGuesses(settings.maxWrong);
        }
      }
    } catch {
      setInvalidSharedSelection(true);
    }
  }, [sharedEdition, reducedWords, hasCustomWords, language, handleWordFilterChange]);

  // Word class info stays until manually closed

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (mobileGameSettingsOpen || soundPlay || startDialogOpen) return;
      // Settings own their keyboard input; adjusting them must not spend guesses.
      if (event.target instanceof Node && sizePanelRef.current?.contains(event.target)) return;
      if(event.isComposing || event.ctrlKey || event.metaKey || event.altKey || (event.target instanceof HTMLElement && (event.target.closest('input,textarea,[contenteditable="true"],[role="dialog"]:not([data-letter-hint-dialog])'))))return;
      const key = event.key.normalize('NFC').replace(/ß/g,'ẞ').toUpperCase();
      const validLetters = icelandicWord ? ICELANDIC_ORDINARY_ACTIVATION.alphabet : getValidLetters(inputLanguage);
      if (key.length === 1 && validLetters.includes(key)) {
        handleGuess(key);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileGameSettingsOpen, handleGuess, inputLanguage, icelandicWord, startDialogOpen, soundPlay]);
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

  if (invalidSharedSelection) return <main className="min-h-screen grid place-items-center p-6"><div className="max-w-lg space-y-4 text-center"><p role="alert">{language==='sv'?'Den delade kategorin finns inte längre. Välj kategorier i menyn för att börja spela.':'This shared category is unavailable. Choose categories in the menu to start playing.'}</p><Button asChild><Link to={`/?lang=${language}`} onClick={()=>window.location.assign(`/?lang=${language}`)}>{language==='sv'?'Tillbaka till ordspelet':'Back to the word game'}</Link></Button></div></main>;

  const sizePanel = (
    <div id={sizePanelId} ref={sizePanelRef} data-visible={sizeMenuOpen}
      onPointerDownCapture={resetSizeMenuTimeout}
      onKeyDownCapture={resetSizeMenuTimeout}
      onFocusCapture={resetSizeMenuTimeout}
      style={{ transform: "var(--page-preview-panel, none)", transformOrigin: "top left" }}
      className="size-panel relative z-50 pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 max-w-full">
      <AnimatePresence>
        {sizeMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="max-w-full"
          >
            <div className="flex flex-wrap justify-center items-center gap-1.5 bg-background/80 dark:bg-background/80 backdrop-blur-sm rounded-full px-2 py-1 shadow-sm border border-border">
              <button
                type="button"
                aria-pressed={autoView}
                onClick={() => { resetSizeMenuTimeout(); enableAutoView(); }}
                className="screen-fit-auto min-h-11 rounded-full border-2 border-blue-300 px-3 py-2 text-sm font-bold text-blue-800 bg-blue-50"
              >
                {{ sv: "Anpassa till skärmen", en: "Fit to screen", fi: "Sovita näyttöön", nb: "Tilpass til skjermen", da: "Tilpas til skærmen", es: "Ajustar a la pantalla", fr: "Adapter à l’écran", de: "An Bildschirm anpassen", sr: "Прилагоди екрану", "zh-Hans": "适应屏幕", ja: "画面に合わせる", ko: "화면에 맞추기" }[language] ?? "Fit to screen"}
              </button>
              <button
                onClick={() => showIndicator('page')}
                className="px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-full font-bold transition-all flex items-center justify-center gap-1.5 text-white text-[10px] sm:text-xs bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 shadow-sm"
              >
                <span className="flex items-center justify-center w-4 h-4 rounded-full bg-black/20">
                  <ZoomIn className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                </span>
                {gameText(uiLanguage, "Helsida", "Page", "Страница")}
              </button>
              <button
                onClick={() => showIndicator('rows')}
                className="px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-full font-bold transition-all flex items-center justify-center gap-1.5 text-white text-[10px] sm:text-xs bg-gradient-to-br from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-sm"
              >
                <span className="flex items-center justify-center w-4 h-4 rounded-full bg-black/20">
                  <Rows3 className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                </span>
                {gameText(uiLanguage, "Rader", "Rows", "Редови")}
              </button>
              <button
                onClick={() => showIndicator('letters')}
                className="px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-full font-bold transition-all flex items-center justify-center gap-1.5 text-white text-[10px] sm:text-xs bg-gradient-to-br from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 shadow-sm"
              >
                <span className="flex items-center justify-center w-4 h-4 rounded-full bg-black/20">
                  <Type className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                </span>
                {gameText(uiLanguage, "Bokstäver", "Letters", "Слова")}
              </button>
              
              <AnimatePresence mode="wait">
                {activeIndicator === 'page' && (
                  <motion.div
                    key="page-slider"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.15 }}
                    className="flex flex-col items-center gap-1"
                  >
                    <PageScaleSlider value={activeViewScale} commit={setActiveViewScale}
                        onActivity={resetSizeMenuTimeout}
                        label={gameText(uiLanguage, "Helsidans storlek", "Page size", "Величина странице")} />
                    <label className="flex items-center justify-center gap-1 text-xs font-bold text-blue-600">
                      <span>Zoom</span>
                      <input
                        type="number"
                        min={50}
                        max={150}
                        step={1}
                        inputMode="numeric"
                        value={zoomInput ?? String(activeViewScale)}
                        onChange={(e) => { resetSizeMenuTimeout(); setZoomInput(e.target.value); }}
                        onBlur={() => {
                          const value = zoomInput?.trim();
                          if (value && Number.isFinite(Number(value))) {
                            setActiveViewScale(Math.min(150, Math.max(50, Math.round(Number(value)))));
                          }
                          setZoomInput(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); }
                        }}
                        className="w-20 min-h-9 rounded-lg border border-blue-300 bg-white px-2 text-center text-sm text-blue-700"
                      />
                      <span>%</span>
                    </label>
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
                    className="flex flex-col items-center gap-1"
                  >
                    <div className="flex items-center gap-1">
                    <input
                      type="range"
                      min={1}
                      max={5}
                      step={1}
                      value={keyboardLetterSize}
                      onChange={(e) => { resetSizeMenuTimeout(); handleKeyboardLetterSizeChange(Number(e.target.value)); }}
                      aria-label={gameText(uiLanguage, "Bokstavsstorlek", "Letter size", "Величина слова")}
                      aria-valuetext={`${keyboardLetterSize}x`}
                      className="w-32 sm:w-40 h-11 cursor-pointer touch-pan-y accent-orange-500"
                    />
                    <span className="text-[7px] sm:text-[9px] font-bold text-orange-600 min-w-[22px] text-center">
                      {keyboardLetterSize}x
                    </span>
                                            </div>

                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  const newWordLabel = isSignAlphabet ? signAlphabetNextLabels[uiLanguage] : gameText(uiLanguage, "Nytt ord", "New word", "Нова реч");
  const undoNewWordLabel = gameText(uiLanguage, "Ångra", "Undo", "Поништи");
  const newWordControl = (
    <RoundWordActions alphabetButton={isSignAlphabet} label={newWordLabel} undoLabel={undoNewWordLabel}
      onNewWord={handleNewWord} canUndo={newWordUndo.canUndo} onUndo={handleUndoNewWord} />
  );

  // The teacher chose mixed clues: chance decides once for each word that comes up.
  if (drawnClue.current?.word !== currentWord) drawnClue.current = { word: currentWord, level: Math.random() < 0.5 ? "easy" : "hard" };
  const shownHintDifficulty = currentWord.randomClue ? drawnClue.current.level : activeHintDifficulty;
  const translatedHint = pilotMode
    ? {hint: currentWord.hint, vagueHint: currentWord.vagueHint, category: currentWord.category, translationAvailable: true}
    : getHintInLanguage(currentWord, language, hintLanguage);
  const transformed = showHint && !isSignAlphabet
    ? translatedHint.translationAvailable
      ? pilotMode
        ? {...translatedHint, hint: shownHintDifficulty === 'hard' ? translatedHint.vagueHint : translatedHint.hint}
        : transformHintData(translatedHint.hint, translatedHint.category, currentWord.word, shownHintDifficulty, hintLanguage, translatedHint.vagueHint)
      : translatedHint
    : null;
  const displayedHint = isSignAlphabet ? translatedHint.hint : transformed?.hint;
  const clueCategory = transformed?.category || translatedHint.category;
  // A vague category must not reveal the original theme through its art.
  const clueCategoryId = clueCategory === translatedHint.category ? currentWord.categoryIds?.[0] : undefined;
  const availableHintLanguages = soundPlay ? [] : pilotMode ? ['sv' as const] : languageOptions
    .filter(option => getHintInLanguage(currentWord, language, option.code).translationAvailable)
    .map(option => option.code);

  // Phones show the heading and the answer box as one group, centred between the
  // pictures and the keyboard (owner decision 26 December).
  const signAnswerHeading = isSignAlphabet && !tabletSignLayout && dragEligible && toddlerInputMode ? (
    <div data-testid="flower-word-class" className="text-center" lang={language}>
      <span className="inline-block whitespace-nowrap border-b-2 border-[#9775a8] pb-0.5 text-base font-semibold leading-snug text-[#735284]">
        {partOfSpeechLabel(currentWord.partOfSpeech, uiLanguage) || gameText(uiLanguage, "Bokstav", "Letter", "Слово")}
      </span>
    </div>
  ) : undefined;

  // Used by the search and by "Prova nu" in Om spelet.
  const openPractice = (target: Destination) => {
    setPracticePickerOpen(false);
    setMobileGameSettingsOpen(false);
    if ('mode' in target) {
      setSoundCategorySelections([]);
      setSoundCategory(target.categoryId ? {language, mode:target.mode, id:target.categoryId} : undefined);
      if (pilotMode) handleLanguageChange(language);
      setSoundPlaySelected(true);
      setSoundPlayMode(target.mode);
      setSoundPlaySelection(value => value + 1);
    } else {
      setSoundCategory(undefined); setSoundCategorySelections([]);
      setSoundPlaySelected(false);
      handleWordFilterChange(target.filter);
    }
  };

  return (
    <div role="main" data-sign-alphabet={isSignAlphabet || undefined} data-sign-tablet-layout={tabletSignLayout || undefined} data-fullscreen={isFullscreen || undefined} data-compact-clue={landscapeClue && !soundPlay ? "true" : undefined} data-screen-layout={screenFit.large ? "large" : "mobile"} data-pilot-entry-id={pilotMode ? currentWord.entryId : undefined} data-game-mode={soundPlay ? "sound" : "word"} data-size-mode={autoView ? "auto" : "manual"} className="word-game-shell min-h-screen min-h-[100dvh] relative overflow-x-auto select-none" style={{ WebkitTapHighlightColor: 'transparent' }}>
      {!soundPlay && <GuessAnnouncer word={currentWord.word} guessed={guessedLetters} wrong={wrongGuesses} maxWrong={withoutFailure ? undefined : maxWrongGuesses} over={gameOver} uiLanguage={uiLanguage} />}
      {!signFilter && sharedEdition !== 'sound' && !hasCustomWords && !isSharedCategory && !isSharedSound && !new URLSearchParams(window.location.search).has('entry') && !new URLSearchParams(window.location.search).has('preview') && startLanguage && <GameStartChoice
        language={startLanguage ? (chosenMenuLanguage || country ? uiLanguage : startLanguage) : null}
        onLanguage={value => {
          // The choice at the start sets everything: the menus, Ord på and Ledtråd på.
          changeMenuLanguage(value);
          if (value !== language) handleLanguageChange(value);
          setHintLanguage(value);
        }}
        onOpenChange={setStartDialogOpen}
        onChoose={game => {
          setSoundPlaySelected(game !== 'word');
          setSoundCategory(undefined); setSoundCategorySelections([]);
          if (game === 'beginner') {
            setSoundPlayMode(beginnerWords[language]?.length === 50 ? 'beginner' : 'all');
          } else if (game === 'sound') {
            setSoundPlayMode(language === 'sv' || language === 'en' || language === 'fi' ? 'course' : 'all');
          } else {
            setWordFilter(mainGameWordFilter());
            setDifficulty('easy');
            setMaxWrongGuesses(DEFAULT_MAX_WRONG);
            setIsSuperHard(false);
            setHintDifficulty('easy');
            setActiveHintDifficulty('easy');
            setCurrentWord(pickWord(language, 'easy', undefined, mainGameWordFilter()));
            setGuessedLetters(new Set());
            setWrongGuesses(0);
          }
        }}
      />}
      {/* Mute toggle button - prominent during the opening size controls, then compact */}
      {!soundPlay && <div className={`game-audio-corner fixed z-[9999] flex flex-col items-center gap-1 group pointer-events-auto transition-all duration-300 ${audioIntroActive ? "top-3 left-3" : "top-1 left-1"} ${!audioIntroActive ? "audio-intro-finished" : ""}`}>
        <button
          onClick={() => {
            setAudioIntroActive(false);
            const v = !muted;
            setAudioMuted(v);
            setMuted(v);
          }}
          className={`desktop-audio-control w-6 h-6 relative rounded-full border-[3px] border-black flex items-center justify-center transition-all duration-300 ease-out ${muted ? "desktop-audio-muted bg-white shadow-sm" : "desktop-audio-on bg-[#FF9F68] shadow-[0_0_8px_rgba(255,159,104,0.45)]"} active:ring-4 active:ring-[#FF9F68]/60`}
          title={muted ? (gameText(uiLanguage, "Sätt på ljud", "Unmute", "Укључи звук")) : (gameText(uiLanguage, "Stäng av ljud", "Mute", "Искључи звук"))}
          aria-label={muted ? (gameText(uiLanguage, "Sätt på ljud", "Unmute", "Укључи звук")) : (gameText(uiLanguage, "Stäng av ljud", "Mute", "Искључи звук"))}
        >
          {muted ? (
            <VolumeOff aria-hidden="true" className="w-3.5 h-3.5 text-black transition-all duration-300" strokeWidth={2.2} />
          ) : (
            <svg aria-hidden="true" viewBox="0 0 24 24" className="w-3.5 h-3.5 text-black transition-all duration-300" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 4.6 7.2 8.5H4.6a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1h2.6l3.8 3.9V4.6Z" />
              <path d="M15 9.2a4 4 0 0 1 0 5.6" />
              <path d="M18 6.3a8 8 0 0 1 0 11.4" />
            </svg>
          )}
        </button>
      </div>}
      {sharedExercise && <LeaveShared language={chosenMenuLanguage || country ? uiLanguage : hasCustomWords ? hintLanguage : language} open={leavingShared} onOpenChange={setLeavingShared}
        onLeave={() => window.location.replace(`${launchEdition ? LAUNCH_PATH : '/'}?lang=${language}`)} />}
      {feedbackAddress && !isPupilAssignment && <Feedback language={uiLanguage} game={soundPlay ? 'sound' : 'word'} address={feedbackAddress} />}
      {/* Fullscreen toggle button - fixed top right */}
      <button
        onClick={() => fullscreenActive() ? setConfirmFullscreenExit(v => !v) : void toggleFullscreen()}
        aria-expanded={isFullscreen ? confirmFullscreenExit : undefined}
        className="game-fullscreen-corner fixed top-1 right-1 z-[9999] p-1 rounded-full bg-white/90 dark:bg-card/90 backdrop-blur-sm shadow-sm border border-border hover:bg-white dark:hover:bg-card transition-all"
        aria-label={isFullscreen ? (gameText(uiLanguage, "Avsluta helskärm", "Exit fullscreen", "Изађи из целог екрана")) : (gameText(uiLanguage, "Helskärm", "Fullscreen", "Цео екран"))}
        title={isFullscreen ? (gameText(uiLanguage, "Avsluta helskärm", "Exit fullscreen", "Изађи из целог екрана")) : (gameText(uiLanguage, "Helskärm", "Fullscreen", "Цео екран"))}
      >
        {isFullscreen ? (
          <Minimize2 className="w-3.5 h-3.5 text-foreground" />
        ) : (
          <Maximize2 className="w-3.5 h-3.5 text-foreground" />
        )}
      </button>
      {isFullscreen && confirmFullscreenExit && (
        <div role="group" aria-label={gameText(uiLanguage, "Lämna helskärm?", "Leave fullscreen?", "Изаћи из целог екрана?")} className="fixed top-16 right-3 z-[10000] max-w-[calc(100vw-1.5rem)] w-72 rounded-xl border border-border bg-card text-card-foreground shadow-lg p-3 md:w-[22rem] md:p-4">
          <p className="mb-3 text-base font-extrabold leading-snug md:text-lg">{gameText(uiLanguage, "Är du säker på att du vill lämna helskärmsläget?", "Are you sure you want to leave fullscreen?", "Да ли желиш да изађеш из целог екрана?")}</p>
          <div className="flex gap-2">
            <button type="button" className="min-h-11 flex-1 rounded-lg border border-border px-3 py-2" onClick={() => setConfirmFullscreenExit(false)}>{gameText(uiLanguage, "Nej", "No", "Не")}</button>
            <button type="button" className="min-h-11 flex-1 rounded-lg bg-primary text-primary-foreground px-3 py-2" onClick={() => { setConfirmFullscreenExit(false); if (fullscreenActive()) void toggleFullscreen(); }}>{gameText(uiLanguage, "Ja", "Yes", "Да")}</button>
          </div>
        </div>
      )}
      {/* A measured frame reserves the transformed height, avoiding phantom scrolling. */}
      <div ref={gameFrameRef} className="game-scale-frame" style={{
        minWidth: Math.ceil(screenFit.logicalWidth * activeViewScale / 100),
        height: screenFit.contentHeight ? Math.ceil(screenFit.contentHeight * activeViewScale / 100) : undefined,
      }}>
      <div 
        ref={gameContentRef}
        className="game-content flex flex-col items-center pt-1 sm:pt-2 md:pt-3 pb-0 px-2 sm:px-4 w-full max-w-6xl origin-top"
        style={{ 
          width: screenFit.logicalWidth,
          overflowAnchor: isSignAlphabet ? "none" : undefined,
          ...(autoView ? { '--game-anchor-height': `${Math.max(1, screenFit.availableHeight) / (activeViewScale / 100)}px` } : {}),
          maxWidth: 'none',
          position: 'absolute',
          left: 0,
          right: 0,
          marginInline: 'auto',
          top: 0,
          transform: `scale(var(--page-preview-scale, ${activeViewScale / 100}))`,
          transformOrigin: 'top center',
          // Frame and visual geometry update together during resizing/manual zoom.
          transition: 'none',
          willChange: 'auto'

        }}
      >
        {/* Header + menu grouped so global spacing never inflates this gap */}
        <div className={`title-menu-group relative flex flex-col items-center w-full ${mobileGameSettingsOpen ? "z-[100]" : ""}`}>
        <style>{`
          @keyframes game-settings-soft-gold {
            0%, 100% { box-shadow: 0 0 5px 1px #eeb82b26, 0 5px 9px #0002; }
            50% { box-shadow: 0 0 11px 3px #ffc52c4d, 0 5px 9px #0002; }
          }
          .game-settings-gold-glow[aria-expanded="false"] { animation: game-settings-soft-gold 6s ease-in-out infinite; }
          @media (prefers-reduced-motion: reduce) {
            .game-settings-gold-glow[aria-expanded="false"] { animation: none; box-shadow: 0 0 5px 1px #eeb82b26, 0 5px 9px #0002; }
          }
          .header-size-control { display: inline-flex; position: relative; align-items: center; flex-shrink: 0; gap: 8px; }
          @media (max-width: 767px) {
            .header-size-control { width: 100%; justify-content: center; }
            .title-block:has(> .size-panel[data-visible="true"]) { position: relative; z-index: 110; }
            .title-block > .size-panel {
              position: absolute;
              top: 100%;
              left: 0;
              width: max-content;
              max-width: min(17rem, 90vw);
              max-height: 60dvh;
              overflow: auto;
              border-radius: 1rem;
              box-shadow: 0 3px 12px rgb(0 0 0 / 18%);
            }
            .title-block > .size-panel > div > div {
              flex-flow: column nowrap;
              align-items: stretch;
              border-radius: 1rem;
              background-color: hsl(var(--background));
            }
            .title-block > .size-panel:not(:has(input)) { max-width: 7rem; }
          }
        `}</style>
        {/* Keep the automatic canvas scale from changing the title between modes. */}
        <motion.div className="title-block flex flex-col items-center text-center" initial={{
          opacity: 0,
          y: -20
        }} animate={{
          opacity: 1,
          y: 0
        }}>
          <div
            className="game-title-row mb-0 flex items-center justify-center"
            style={autoView ? { zoom: 100 / activeViewScale } : undefined}
          >
            <span aria-hidden="true" className="title-size-trigger pointer-events-none"><TitleFlower colors={getFlowerColors(flowerType, 6)} /></span>
            <GameAbout language={uiLanguage} soundPlay={soundPlay} expressions={soundPlay && expressions} beginner={soundPlayMode === "beginner"} />
            <span aria-hidden="true" className="title-size-trigger pointer-events-none"><TitleFlower colors={getFlowerColors(flowerType, 6)} /></span>
          </div>
          {smallScreen && sizePanel}
        </motion.div>

          {!smallScreen && sizePanel}

        {/* Action Buttons - smaller on mobile */}
        <motion.div ref={gameSettingsRowRef} style={{ zoom: hasCustomWords ? 1 : 1.1 }} className={`menu-row relative z-[100] pointer-events-auto mb-1 sm:mb-2 flex w-full ${hasCustomWords ? "flex-nowrap" : "flex-wrap"} justify-center items-center gap-1.5 sm:gap-3`}>
              {!hasCustomWords && !signFilter && !soundPlay && <LanguageSelector launchEdition={launchEdition} language={language} uiLanguage={uiLanguage} icelandic={pilotWordChoice} onLanguageChange={value => { setMobileGameSettingsOpen(false); setSoundPlaySelected(false); handleLanguageChange(value, value === 'sv' && icelandicClue ? 'sv-is' : null); if (!pilotMode) setHintLanguage(hintLanguage); /* Ledtråd på decides the clues (owner's decision 27 December 2026). */ }} entryId={currentWord.entryId} supportLanguage={hintLanguage} />}
              {!hasCustomWords && soundPlay && !isLockedSound && <LanguageSelector launchEdition={launchEdition} language={language} uiLanguage={uiLanguage} onLanguageChange={changeSoundLanguage} />}
              <div className="relative min-w-0 max-w-full">
              {!soundPlay && wordLevelNotice && <AutomaticWordLevelNotice
                key={wordLevelNotice.levels.join(':') + ':' + wordLevelNotice.selections.join(':')}
                language={uiLanguage}
                levels={wordLevelNotice.levels.map(level => wordLevelLabels[uiLanguage][level])}
                selections={wordLevelNotice.selections.map(wordClass => {
                  const label = getWordClassLabel(wordClass, uiLanguage);
                  return language === 'sv' ? label.toLocaleLowerCase('sv-SE') : label;
                })}
                onClose={closeWordLevelNotice}
                suspended={!!wordClassInfo}
              />}
              {<button type="button" className="inline-flex items-center justify-center gap-1 my-1 rounded-full border-[3px] border-white bg-gradient-to-b from-[#ffa06c] to-[#a63b16] h-12 px-3 sm:h-14 sm:px-4 shrink-0 text-white shadow-[0_4px_8px_#0003] game-settings-gold-glow" ref={leftTriggerRef} aria-label={gameText(uiLanguage, "Spelinställningar", "Game settings", "Подешавања игре")} aria-expanded={mobileGameSettingsOpen} onClick={() => { if (sizeMenuOpen) dismissSizeSettings(); else setMobileGameSettingsOpen(v => !v); }}><svg aria-hidden="true" focusable="false" viewBox="0 0 32 32" className="h-7 w-7 drop-shadow-[0_1px_1px_#63250e] sm:h-8 sm:w-8" fill="none" stroke="currentColor" strokeWidth="4.25" strokeLinecap="round"><path d="M7 8h18M7 16h18M7 24h18"/></svg><ChevronDown aria-hidden="true" className={`h-4 w-4 shrink-0 drop-shadow-[0_1px_1px_#63250e] transition-transform sm:h-5 sm:w-5 ${mobileGameSettingsOpen ? "rotate-180" : ""}`} strokeWidth={3.5} /></button>}
</div>
              <div data-game-settings-overlay className={mobileGameSettingsOpen ? "game-menu absolute left-1/2 top-full z-[80] mt-1 flex overflow-y-auto overscroll-contain -translate-x-1/2 flex-col items-stretch rounded-2xl border border-primary/20 bg-background shadow-xl" : "hidden"}>
              {mobileGameSettingsOpen && <div className="game-menu-language">
                <LanguageFlagSelector launchEdition={launchEdition} flagStyle="code" label={teacherText(uiLanguage, "ui")} language={uiLanguage} onChange={changeMenuLanguage} />
              </div>}
{!sharedExercise && <GameCategorySelector
                reduced={!!sharedEdition}
                sharePath={launchEdition ? LAUNCH_PATH : undefined}
                signShareDefaults={{ withoutFailure: signWithoutFailure, maxWrong: maxWrongGuesses }}
                language={language}
                uiLanguage={uiLanguage}
                hintLanguage={hintLanguage}
                wordFilter={wordFilter}
                soundPlay={soundPlaySelected && soundPlayEligible}
                beginnerActive={soundPlayMode === "beginner"}
                expressionsActive={expressions}
                soundCategories={soundCategorySelections}
                onSoundCategories={soundPlayEligible ? selections => {
                  if (!selections.length) return;
                  if (pilotMode) handleLanguageChange(language);
                  const single = selections.length === 1 ? selections[0] : undefined;
                  setSoundCategorySelections(single?.mode === "beginner" || single?.mode === "expressions" ? [] : selections);
                  setSoundCategory(single?.categoryId ? {language, mode:single.mode, id:single.categoryId} : undefined);
                  setSoundPlayMode(single?.mode ?? "all");
                  setSoundPlaySelected(true);
                  setSoundPlaySelection(selection => selection + 1);
                  setPracticePickerOpen(false);
                  setMobileGameSettingsOpen(false);
                } : undefined}
                onSoundPlay={soundPlayEligible ? () => {
                  if (pilotMode) handleLanguageChange(language);
                  setSoundCategorySelections([]);
                  setSoundCategory(undefined);
                  setMobileGameSettingsOpen(true);
                  setSoundPlaySelected(true);
                  setPracticePickerOpen(true);
                } : undefined}
                onWordFilterChange={filter => { setMobileGameSettingsOpen(false); setSoundPlaySelected(false); setSoundCategory(undefined); setSoundCategorySelections([]); handleWordFilterChange(filter); }}
                toddlerInputMode={toddlerInputMode}
                onToddlerInputModeChange={value => { setToddlerInputMode(value); setMobileGameSettingsOpen(false); }}
              />}
              {sharedExercise && isSignCategory && (
                <span className="category-picker-trigger" style={{ cursor: "default" }}>
                  {wordFilter.type === "multi"
                    ? gameText(uiLanguage, "Teckenspråk", "Sign language", "Знаковни језик")
                    : isSignAlphabet
                      ? gameText(uiLanguage, "🔤 Alfabet", "🔤 Alphabet", "🔤 Азбука")
                      : gameText(uiLanguage, "🤟 Vanliga tecken", "🤟 Common signs", "🤟 Уобичајени знакови")}
                </span>
              )}
              {availableSignThemes && availableSignThemes.size > 1 && wordFilter.type === 'category' && (
                <label className="relative z-50 mb-1 flex items-center gap-2 text-sm font-bold text-purple-950">
                  {gameText(uiLanguage, "Tema", "Theme", "Тема")}
                  <select
                    className="min-h-11 rounded-full border border-purple-200 bg-white px-3 text-purple-950"
                    value={wordFilter.signTheme ?? ''}
                    onChange={event => {
                      const value = event.currentTarget.value;
                      const signTheme = commonSignThemes.find(theme => theme === value);
                      cancelSpeech();
                      setMobileGameSettingsOpen(false);
                      handleWordFilterChange({ ...wordFilter, signTheme }, true);
                    }}
                  >
                    <option value="">Alla tecken</option>
                    {commonSignThemes.filter(theme => availableSignThemes.has(theme)).map(theme => (
                      <option key={theme} value={theme}>{theme}</option>
                    ))}
                  </select>
                </label>
              )}
              {sharedExercise ? (
                <button type="button" className="category-picker-trigger leave-shared-trigger" onClick={() => setLeavingShared(true)}>
                  <ArrowLeft size={18} aria-hidden="true" />
                  {teacherBackLabel ?? gameText(uiLanguage, "Tillbaka till huvudspelet", "Back to main game", "Назад на главну игру")}
                </button>
              ) : isSignCategory && (
                <button type="button" className="category-picker-trigger" onClick={() => {
                  setMobileGameSettingsOpen(false);
                  handleWordFilterChange(mainGameWordFilter());
                }}>{gameText(uiLanguage, "Till huvudmenyn", "Main menu", "Главни мени")}</button>
              )}
              {soundPlay && expressions && hasCommonExpressions(language) && !isLockedSound && <ExpressionPicker language={uiLanguage === "sv" ? "sv" : "en"} group={soundCategoryId} open={practicePickerOpen} onOpenChange={setPracticePickerOpen} onChange={group => {
                setSoundCategory(group ? { language, mode: "expressions", id: group } : undefined);
                setMobileGameSettingsOpen(false);
                setSoundPlaySelection(selection => selection + 1);
              }} />}
              {soundPlay && !expressions && (!isLockedSound || !sharedSounds.length) && <SoundPlayModePicker language={language} uiLanguage={uiLanguage} value={soundPlayMode} categoryId={soundCategoryId} categorySelections={soundCategorySelections} open={practicePickerOpen} onOpenChange={setPracticePickerOpen} onChange={(mode, categoryId) => {
                setSoundCategorySelections([]);
                setSoundCategory(categoryId ? {language, mode, id:categoryId} : undefined);
                setMobileGameSettingsOpen(false);
                setSoundPlayMode(mode);
                setSoundPlaySelection(selection => selection + 1);
              }} />}


          {!soundPlay && <DifficultySettings
            locked={sharedExercise && !allowDifficultyChange}
            mixedClues={mixedClues}
            letterHelp={letterHelp} onLetterHelpChange={setLetterHelp}
            silhouetteHelp={silhouetteHelp} onSilhouetteHelpChange={setSilhouetteHelp}
            lockLabel={sharedExercise && !hasCustomWords
              ? gameText(uiLanguage, "Svårighetsinställningarna är låsta", "Difficulty settings are locked", "Подешавања тежине су закључана")
              : undefined}
            wordLevelDisabled={!allowDifficultyChange || usesCategoryWordLevels(wordFilter)}
            hasEasyWords={hasWordsAtLevel("easy")}
            hasMediumWords={hasWordsAtLevel("medium")}
            hasHardWords={hasWordsAtLevel("hard")}
            difficulty={hasCustomWords && !allowDifficultyChange ? currentWord.difficulty : difficulty}
            currentWordLevel={currentWord.difficulty}
            maxWrongGuesses={maxWrongGuesses}
            withoutFailure={withoutFailure}
            mistakesLocked={mistakeSettingsLocked}
            onWithoutFailureChange={useNoMistakesToggle || useWordMistakeMode || canonicalCategory === "Babblarna" ? value => {
              if (mistakeSettingsLocked) return;
              if (useWordMistakeMode) {
                setWordWithoutFailure(value);
                setGuessedLetters(previous => new Set([...previous].filter(letter => currentWord.word.includes(letter))));
                setWrongGuesses(0);
                return;
              }
              if (useNoMistakesToggle) setSignWithoutFailure(value);
              else setBabblarnaMistakes(!value);
              setGuessedLetters(new Set());
              setWrongGuesses(0);
            } : undefined}
            onPanelOpenChange={setDifficultyPanelOpen}
            onDifficultyChange={handleDifficultyChange} 
            onMaxWrongGuessesChange={handleMaxWrongChange} 
            onSuperHardToggle={handleSuperHardToggle} 
            isSuperHard={isSuperHard} 
            showHint={showHint} 
            onShowHintChange={setShowHint} 
            hintLevelDisabled={isSignAlphabet}
            hintLevelHidden={hasCustomWords && !canSwitchCustomClues}
            hintDifficulty={hintDifficulty} 
            onHintDifficultyChange={level => { if (isSharedCategory) setShowHint(true); handleHintDifficultyChange(level); }}
            language={uiLanguage}
            toddlerMode={toddlerMode}
            showToddlerAge={canonicalCategory === "Babblarna"}
            onToddlerModeChange={handleToddlerModeChange}
            toddlerInputMode={toddlerInputMode}
            onToddlerInputModeChange={setToddlerInputMode}
          />}
          {mobileGameSettingsOpen && !sharedExercise && <WholeGameSearch language={language} uiLanguage={uiLanguage} reduced={!!sharedEdition} onSelect={openPractice} />}
          {mobileGameSettingsOpen && <GameTools language={uiLanguage} launchEdition={launchEdition} canTeach={!isPupilAssignment} onActiveChange={setToolActive} onStart={sharedExercise || sharedEdition ? () => setMobileGameSettingsOpen(false) : game => openPractice(game === 'sign' ? { filter: { type: 'category', categoryKey: 'Teckenspråk Alfabet' } } : game === 'game' ? { filter: mainGameWordFilter() } : { mode: game === 'beginner' ? 'beginner' : 'course' })} zoom={() => { leftTriggerRef.current?.focus(); setMobileGameSettingsOpen(false); if (!sizeMenuOpen) toggleSizeSettings(); }} />}
          </div>
          {soundPlay && expressions && hasCommonExpressions(language) && !isLockedSound && <LanguageFlagSelector
            launchEdition flagStyle="crayon" flagOnly label={gameText(uiLanguage, "Betyder på:", "Meaning in:", "Значи на:")}
            language={meaningLanguage} onChange={changeMeaningLanguage} />}
          {!soundPlay && showHint && displayedHint && (
            <HintLanguageSelector
              launchEdition={launchEdition}
              available={availableHintLanguages}
              hintLanguage={hintLanguage}
              uiLanguage={uiLanguage}
              icelandic={pilotClueChoice}
              onHintLanguageChange={handleHintLanguageChange}
            />
          )}
</motion.div>
        </div>

        {soundPlay ? (expressions && hasCommonExpressions(language) ? <ExpressionPlay key={`${language}:${soundPlaySelection}`} language={language} uiLanguage={uiLanguage === "sv" ? "sv" : "en"} answerLanguage={meaningLanguage} group={soundCategoryId} muted={muted || startDialogOpen || !!wordClassInfo} flowerType={flowerType} potType={potType} /> : soundPlayMode === "beginner" ? <BeginnerSoundPlay key={`${language}:${soundPlaySelection}`} language={language} muted={muted || startDialogOpen || !!wordClassInfo} flowerType={flowerType} potType={potType} /> : <SwedishSoundPlay key={`${language}:${soundPlaySelection}`} language={language} uiLanguage={uiLanguage} muted={muted || startDialogOpen || !!wordClassInfo} flowerType={flowerType} potType={potType} trainingMode={soundPlayMode} categoryId={soundCategoryId} categorySelections={soundCategorySelections.length>1?soundCategorySelections:undefined} onCourseComplete={() => setSoundPlayMode("all")} />) : <>
        <div className={`hint-flower-group ${!isCurrentWordSpecial && !isCountryCategory(currentWord.category) ? "text-word-layout" : ""} mb-1 sm:mb-2 flex flex-col items-center gap-0 sm:gap-1 w-full max-w-4xl justify-center`}>
          {/* Shared hint card for word signs and the hand alphabet */}
          <div style={{ zoom: 1.1, maxWidth: "90.9%" }} className="hint-shell relative z-50 pointer-events-auto flex items-center gap-2 sm:gap-3 scale-95 sm:scale-105">
            <HintCard hideWordClass partOfSpeech={currentWord.partOfSpeech} geoEntityId={currentWord.geoEntityId}
              lyricPrompt={currentWord.exerciseType==='nursery-lyric'?renderLyricGap(currentWord.lyricPrompt,currentWord.word,guessedLetters,gameOver):undefined}
              lyricSongTitle={currentWord.exerciseType==='nursery-lyric'?currentWord.lyricSongTitle:undefined}
              lyricLanguage={inputLanguage}

              hint={displayedHint}
              category={clueCategory}
              categoryId={clueCategoryId}
              language={language}
              uiLanguage={uiLanguage}
              availableHintLanguages={availableHintLanguages}
              hintLanguage={hintLanguage}
              icelandic={pilotClueChoice}
              compactLandscape={landscapeClue}
              showHint={showHint}
            />

            
          </div>
          <div className="contents">
          {centeredLetterHint && (
            <ChallengeDialog.Root open modal={false} onOpenChange={open => {
              if (!open) dismissHintOffer();
            }}>
              <ChallengeDialog.Portal container={document.fullscreenElement as HTMLElement | null}>
                <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[10000] bg-black/35" />
                <ChallengeDialog.Content data-letter-hint-dialog aria-describedby={undefined}
                  onInteractOutside={event => event.preventDefault()}
                  className="fixed left-1/2 top-1/2 z-[10001] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white px-4 pb-4 pt-12 shadow-xl">
                  <ChallengeDialog.Title className="sr-only">
                    {gameText(uiLanguage, "Bokstavsledtråd", "Letter hint", "Помоћ око слова")}
                  </ChallengeDialog.Title>
                  <ChallengeDialog.Close
                    aria-label={gameText(uiLanguage, "Stäng ledtråden", "Close hint", "Затвори помоћ")}
                    className="absolute right-1 top-1 grid size-11 place-items-center rounded-full bg-slate-900 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                  >
                    <X aria-hidden="true" className="size-4" />
                  </ChallengeDialog.Close>
                  <HintOffer show type="revealLetter" language={uiLanguage} onAccept={handleHintOfferAccept} />
                </ChallengeDialog.Content>
              </ChallengeDialog.Portal>
            </ChallengeDialog.Root>
          )}
          {/* Flower Display - clickable to change flower type, moved down with mt-4 */}
          <div className={`flower-row ${isSignCategory ? "sign-flower-row" : ""} relative z-10 flex items-center justify-center gap-0 -my-20 sm:-my-16 md:-my-14 pointer-events-none`}>
            <SignLanguageCharacter word={currentWord.word} category={currentWord.category} visible={(!gameOver || tabletSignLayout) && isCurrentWordSpecial} />
            {tabletSignLayout && <div className="sign-tablet-answer">
              <span className="sign-tablet-answer-label">{partOfSpeechLabel(currentWord.partOfSpeech,uiLanguage) || gameText(uiLanguage,"Bokstav","Letter","Слово")}</span>
              <div ref={setSignAnswerTarget} data-sign-tablet-answer-host="" className="sign-tablet-answer-host"/>
            </div>}
            {(buildingImage || characterId) && <div aria-hidden="true" className="w-[5.5rem] shrink-0 sm:w-28 md:w-36 lg:w-44" />}
            {/* Flag/Map toggle + display to the left of flower — only for country categories */}
            {isGeographyQuestion && geographyViewMode && (() => {
              const countryCode = getCountryCode(currentWord.word,currentWord.geoEntityId);
              const coords = countryCode ? getCountryCoords(countryCode) : null;
              const toggleVisible = () => setCountryVisible(prev => !prev);
              const hideLabel = countryVisible
                ? (gameText(uiLanguage, "Dölj", "Hide", "Сакриј"))
                : (geographyViewMode === "flag"
                    ? (gameText(uiLanguage, "Visa flagga", "Show flag", "Прикажи заставу"))
                    : (gameText(uiLanguage, "Visa karta", "Show map", "Прикажи мапу")));
              return countryCode ? (
                <div className="flower-geography pointer-events-auto flex-shrink-0 flex flex-col items-center">
                  <button className={`flower-geography-toggle flex items-center justify-center rounded-lg border-2 px-2.5 py-1 transition-all ${
                      countryVisible ? 'border-amber-400 bg-amber-50 text-amber-700' : 'border-primary/30 bg-background hover:border-primary/50 text-muted-foreground'
                    }`}
                    onClick={toggleVisible}
                  >
                    <span className="text-xs sm:text-sm font-extrabold leading-tight">{hideLabel}</span>
                  </button>
                  <AnimatePresence mode="wait">
                    {countryVisible && geographyViewMode === "flag" && (
                      <motion.div
                        key="flag"
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        className="relative cursor-pointer group"
                        onClick={() => setShowFlagEnlarged(true)}
                      >
                        <ReactCountryFlag
                          countryCode={countryCode}
                          svg
                          style={{ width: '7em', height: 'auto', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}
                        />
                        <div className="absolute bottom-[calc(0.5rem+2mm)] right-0.5 bg-background/70 backdrop-blur-sm rounded-full p-0.5 shadow-md border border-border/50 opacity-60 group-hover:opacity-100 transition-opacity">
                          <ZoomIn className="w-3 h-3 text-foreground/70" />
                        </div>
                      </motion.div>
                    )}
                    {countryVisible && geographyViewMode === "map" && coords && (
                      <motion.div
                        key="map"
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        className="relative cursor-pointer group"
                        onClick={() => setShowFlagEnlarged(true)}
                      >
                        <Suspense fallback={<span>Laddar karta…</span>}><CountryMap code={countryCode} word={currentWord.word} geoEntityId={currentWord.geoEntityId} isCapital={currentWord.geoEntityId?.startsWith('capital:')} className="h-28 w-28 rounded-xl shadow-md" /></Suspense>
                        <div className={`absolute bottom-1 right-1 bg-background/70 backdrop-blur-sm rounded-full p-0.5 shadow-md border border-border/50 opacity-60 group-hover:opacity-100 transition-opacity`}>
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
                        {geographyViewMode === "flag" ? (
                          <ReactCountryFlag
                            countryCode={countryCode}
                            svg
                            style={{ width: '14em', height: '14em', borderRadius: '16px', boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}
                          />
                        ) : <Suspense fallback={<span>Laddar karta…</span>}><CountryMap code={countryCode} word={currentWord.word} geoEntityId={currentWord.geoEntityId} isCapital={currentWord.geoEntityId?.startsWith('capital:')} expanded className="max-h-[78dvh] w-[min(94vw,650px)] rounded-xl bg-[#cfe9f6] shadow-md" /></Suspense>}
                      </div>
                    </div>,
                    document.body
                  )}
                </div>
              ) : null;
            })()}
            <div className={`${isSignCategory ? "sign-flower-wrap " : ""}flower-canvas-wrap relative flex-shrink-0 pointer-events-auto`}>
              <motion.div
                className="relative scale-[0.4] sm:scale-[0.5] md:scale-[0.6] game-flower-scale"
                style={{ transformOrigin: "center" }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                {buildingImage && (
                  <img
                    src={buildingImage}
                    alt={inputLanguage === 'sv' ? 'Bild av byggnaden du ska gissa' : inputLanguage === 'da' ? 'Billede af bygningen, du skal gætte' : 'Image of the building to guess'}
                    className="flower-side-art object-contain object-right"
                  />
                )}
                {characterId && (
                  <CharacterPortrait
                    characterId={characterId}
                    className="flower-side-art"
                    preserveAspectRatio="xMaxYMid meet"
                  />
                )}
                <FlowerDisplay
                  potControl={isSignAlphabet && toddlerInputMode && (
                    <SignRoundBack key={toddlerInputMode} drag={toddlerInputMode === "drag"} label={toddlerInputMode === "drag" ? gameText(uiLanguage, "Byt till tangentbord", "Switch to keyboard", "Пређи на тастатуру") : gameText(uiLanguage, "Byt till dra och släpp", "Switch to drag and drop", "Пређи на превлачење")}
                      onBack={() => setToddlerInputMode(mode => mode === "drag" ? "keyboard" : "drag")} />
                  )}
                  language={uiLanguage}
                  wrongGuesses={withoutFailure ? 0 : (isSignCategory || canonicalCategory === "Babblarna") ? wrongGuesses : toddlerMode ? 0 : wrongGuesses}
                  maxWrong={withoutFailure ? 6 : maxWrongGuesses}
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
              <div className={`word-help-slot pointer-events-auto flex-shrink-0 -ml-[3mm] ${showSilhouette ? "flower-side-silhouette" : ""}`}>
                <HintOffer
                  show={letterHintVisible && !centeredLetterHint}
                  type={hintOfferType}
                  language={uiLanguage}
                  onAccept={handleHintOfferAccept}
                  onDismiss={hintOfferType === "revealLetter" ? dismissHintOffer : undefined}
                />
                {(showSilhouetteOffer || showSilhouette) && currentWord.silhouetteId && (
                  <SilhouetteHelp
                    key={currentWord.entryId ?? currentWord.word}
                    id={currentWord.silhouetteId}
                    language={uiLanguage}
                    revealed={showSilhouette}
                    onAccept={() => {
                      if (!showSilhouetteOffer) return;
                      setSilhouetteDecision({ word: currentWord, status: "revealed" });
                      setShowHintOffer(false);
                      setHintOfferShown(true);
                      setUsedExtraHelp(true);
                    }}
                    onUnavailable={() => setSilhouetteDecision({ word: currentWord, status: "dismissed" })}
                    onDismiss={() => setSilhouetteDecision({ word: currentWord, status: "dismissed" })}
                  />
                )}
              </div>
            )}
          </div>
          </div>
        </div>

        {/* The grammatical word class belongs between the flower and answer slots.
            Use the same language-specific labels as the clue card, without guessing
            a class from the category; long labels wrap instead of being clipped. */}
        {!soundPlay && !tabletSignLayout && !signAnswerHeading && !(isGeographyQuestion && !isCityQuestion && geographyViewMode === null) && (() => {
          // Geography keeps its category (country/city) in the clue card.
          // Under the flower, show the grammatical main class instead of
          // the narrower 'proper noun' label, localized to the word language.
          const isGeographicName = currentWord.geoEntityId?.startsWith('country:')
            || currentWord.geoEntityId?.startsWith('capital:')
            || currentWord.geoEntityId?.startsWith('city:');
          const displayedPartOfSpeech = isGeographicName || currentWord.partOfSpeech === 'proper-noun'
            ? 'noun'
            : currentWord.partOfSpeech;
          const wordClass = partOfSpeechLabel(displayedPartOfSpeech, uiLanguage);
          return wordClass ? (
            <div data-testid="flower-word-class" className="relative z-10 mx-auto mt-0 mb-0 max-w-[min(90vw,36rem)] px-2 text-center"
                 lang={language} aria-label={wordClass}>
              <span className="inline-block max-w-full whitespace-normal break-words border-b-2 border-[#9775a8] pb-0.5 text-base font-semibold leading-snug text-[#735284] sm:text-lg md:text-xl">
                {wordClass}
              </span>
            </div>
          ) : null;
        })()}

        {/* Game Area */}
        <div className="word-game-play-area flex flex-col items-center gap-2 sm:gap-3 md:gap-4 w-full max-w-4xl">
          {/* Game Content */}
          <div className="game-area relative flex flex-col items-center justify-center gap-2 sm:gap-4 md:gap-6 w-full mt-8 sm:mt-10">
            {((isGeographyQuestion && !isCityQuestion && geographyViewMode === null) || (dragEligible && !isSignAlphabet && toddlerInputMode === null)) && newWordControl}
            {/* Country mode picker - shown when country category is selected but no mode chosen */}
            {isGeographyQuestion && !isCityQuestion && geographyViewMode === null ? (
              <div className="flex flex-col items-center gap-4 py-8">
                <p className="text-lg font-bold text-foreground">
                  {gameText(uiLanguage, "Välj ett läge:", "Choose a mode:", "Изабери режим:")}
                </p>
                <div className="flex gap-4">
                  <button
                    onClick={() => setCountryViewMode("flag")}
                    className="rounded-2xl px-6 py-4 text-center transition-all bg-amber-50 border-2 border-amber-200 hover:border-amber-400 hover:bg-amber-100 text-amber-700"
                  >
                    <span className="text-3xl block mb-1">🏳️</span>
                    <p className="text-sm font-bold">
                      {gameText(uiLanguage, "Flaggor", "Flags", "Заставе")}
                    </p>
                  </button>
                  <button
                    onClick={() => setCountryViewMode("map")}
                    className="rounded-2xl px-6 py-4 text-center transition-all bg-amber-50 border-2 border-amber-200 hover:border-amber-400 hover:bg-amber-100 text-amber-700"
                  >
                    <span className="text-3xl block mb-1">🗺️</span>
                    <p className="text-sm font-bold">
                      {gameText(uiLanguage, "Kartor", "Maps", "Мапе")}
                    </p>
                  </button>
                </div>
              </div>
            ) : dragEligible && !toddlerInputMode ? (
              /* Mode picker - shown when toddler mode is on but no input mode selected */
              <div className="flex flex-col items-center gap-4 py-8">
                <p className="text-lg font-bold text-foreground">
                  {gameText(uiLanguage, "Välj ett läge:", "Choose a mode:", "Изабери режим:")}
                </p>
                <div className="flex gap-4">
                  <button
                    onClick={() => setToddlerInputMode("keyboard")}
                    className="rounded-2xl px-6 py-4 text-center transition-all bg-purple-50 border-2 border-purple-200 hover:border-purple-400 hover:bg-purple-100 text-purple-600"
                  >
                    <span className="text-3xl block mb-1">⌨️</span>
                    <p className="text-sm font-bold">
                      {gameText(uiLanguage, "Tangentbord", "Keyboard", "Тастатура")}
                    </p>
                  </button>
                  <button
                    onClick={() => setToddlerInputMode("drag")}
                    className="rounded-2xl px-6 py-4 text-center transition-all bg-purple-50 border-2 border-purple-200 hover:border-purple-400 hover:bg-purple-100 text-purple-600"
                  >
                    <span className="text-3xl block mb-1">✋</span>
                    <p className="text-sm font-bold">
                      {gameText(uiLanguage, "Dra & Släpp", "Drag & Drop", "Превуци")}
                    </p>
                  </button>
                </div>
              </div>
            ) : dragEligible && toddlerInputMode === "drag" ? (
              /* Special category drag mode; Babblarna counts incorrect drops. */
              <ToddlerDragDrop uiLanguage={uiLanguage}
                alphabetRound={isSignAlphabet}
                answerHeading={signAnswerHeading}
                answerTarget={tabletSignLayout ? signAnswerTarget : null}
                newWordControl={newWordControl}
                word={currentWord.word}
                guessedLetters={guessedLetters}
                onGuess={handleGuess}
                onWrongDrop={!withoutFailure && (isSignAlphabet || canonicalCategory === "Babblarna") ? () => { if (!gameOver) { playWrongSound(); setWrongGuesses(n => n + 1); } } : undefined}
                language={inputLanguage}
                gameOver={gameOver}
                letterSize={keyboardLetterSize}
                rowCount={keyboardRowCount}
                onRowCountChange={setKeyboardRowCount}
                userSetRowCount={userSetRowCount}
                onBackToModePicker={isSignAlphabet ? undefined : () => setToddlerInputMode(null)}
              />
            ) : dragEligible && toddlerInputMode === "keyboard" ? (
              /* Special category keyboard mode with a back button. */
              <>
                {tabletSignLayout && signAnswerTarget
                  ? createPortal(<div data-sign-round-answer=""><WordDisplay stableTarget icelandicWord={icelandicWord} language={inputLanguage} keepTogether={keepAnswerTogether} word={currentWord.word} guessedLetters={guessedLetters} gameOver={gameOver}/></div>,signAnswerTarget)
                  : signAnswerHeading
                    ? <div className="sign-answer-group">{signAnswerHeading}<div data-sign-round-answer=""><WordDisplay icelandicWord={icelandicWord} language={inputLanguage} keepTogether={keepAnswerTogether} word={currentWord.word} guessedLetters={guessedLetters} gameOver={gameOver}/></div></div>
                    : <div data-sign-round-answer=""><WordDisplay icelandicWord={icelandicWord} language={inputLanguage} keepTogether={keepAnswerTogether} word={currentWord.word} guessedLetters={guessedLetters} gameOver={gameOver}/></div>}
                <Keyboard uiLanguage={uiLanguage} icelandicKeys={icelandicWord} newWordControl={newWordControl} key={inputLanguage==='ko'||inputLanguage==='zh-Hans'?currentWord.entryId??currentWord.word:undefined}
                  extraScriptLetters={customWords?.flatMap(w=>Array.from(w.word))}
                  guessedLetters={guessedLetters} 
                  correctLetters={correctLetters} 
                  onGuess={handleGuess} 
                  disabled={gameOver} 
                  language={inputLanguage}
                  letterSize={keyboardLetterSize}
                  rowCount={keyboardRowCount}
                  onRowCountChange={setKeyboardRowCount}
                  userSetRowCount={userSetRowCount}
                  onBackToModePicker={isSignAlphabet ? undefined : () => setToddlerInputMode(null)}
                />
              </>
            ) : (
              /* Standard mode - normal keyboard with wrong guesses counter, no back button */
              <>
                {/* Word Display + Wrong guesses counter - hidden when sign alphabet drag mode is active */}
                {!(currentWord.category.includes("Teckenspråk Alfabet") && signAlphabetDragMode) && (
                <div className={`answer-and-mistakes flex items-center gap-2 sm:gap-4 ${keepAnswerTogether ? "answer-fit-row" : ""}`}>
                  <WordDisplay icelandicWord={icelandicWord} language={inputLanguage} keepTogether={keepAnswerTogether} word={currentWord.word} guessedLetters={guessedLetters} gameOver={gameOver} />
                  
                  {/* Wrong guesses counter - hidden for special categories */}
                  {(!withoutFailure && (isSignCategory || !isCurrentWordSpecial)) && (
                  <motion.div 
                    className="flex shrink-0 flex-col items-center gap-1 sm:gap-1.5 sm:-translate-x-4"
                    role="img"
                    aria-label={`${gameText(uiLanguage, "Fel", "Wrong", "Грешке")}: ${wrongGuesses} / ${maxWrongGuesses}`}
                    lang={language}
                    initial={reduceMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={reduceMotion ? { duration: 0 } : undefined}
                  >
                    <span className="text-[10px] sm:text-xs md:text-sm font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-red-600 text-white" style={{ fontFamily: "'Baloo 2', cursive" }}>
                      {gameText(uiLanguage, "Fel", "Wrong", "Грешке")}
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
                                  className={`w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full grid place-items-center transition-all duration-300 ${
                                    i < wrongGuesses 
                                      ? "bg-red-600 text-white" 
                                      : "border border-red-400"
                                  }`} 
                                  animate={reduceMotion ? { scale: 1 } : i === wrongGuesses - 1 ? { scale: [1, 1.4, 1] } : {}} 
                                  transition={{ duration: reduceMotion ? 0 : 0.3 }} 
                                >
                                  {i < wrongGuesses && <X aria-hidden="true" className="h-[70%] w-[70%]" strokeWidth={3} />}
                                </motion.div>
                              ))}
                            </div>
                            {secondRowCount > 0 && (
                              <div className="flex gap-1 sm:gap-1.5">
                                {Array.from({ length: secondRowCount }).map((_, i) => {
                                  const dotIndex = firstRowCount + i;
                                  return (
                                    <motion.div 
                                      key={dotIndex} 
                                      className={`w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full grid place-items-center transition-all duration-300 ${
                                        dotIndex < wrongGuesses 
                                          ? "bg-red-600 text-white" 
                                          : "border border-red-400"
                                      }`} 
                                      animate={reduceMotion ? { scale: 1 } : dotIndex === wrongGuesses - 1 ? { scale: [1, 1.4, 1] } : {}} 
                                      transition={{ duration: reduceMotion ? 0 : 0.3 }} 
                                    >
                                      {dotIndex < wrongGuesses && <X aria-hidden="true" className="h-[70%] w-[70%]" strokeWidth={3} />}
                                    </motion.div>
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
                    <ToddlerDragDrop uiLanguage={uiLanguage}
                      newWordControl={newWordControl}
                      key={currentWord.word}
                      onWrongDrop={withoutFailure ? undefined : () => { if (!gameOver) { playWrongSound(); setWrongGuesses(n => n + 1); } }}
                      showSignToggle={true}
                      onSignToggle={() => setSignAlphabetDragMode(false)}
                      word={currentWord.word}
                      guessedLetters={guessedLetters}
                      onGuess={handleGuess}
                      language={inputLanguage}
                      gameOver={gameOver}
                      letterSize={keyboardLetterSize}
                      rowCount={keyboardRowCount}
                      onRowCountChange={setKeyboardRowCount}
                      userSetRowCount={userSetRowCount}
                    />
                ) : (
                  <Keyboard uiLanguage={uiLanguage} icelandicKeys={icelandicWord} newWordControl={newWordControl} key={inputLanguage==='ko'||inputLanguage==='zh-Hans'?currentWord.entryId??currentWord.word:undefined}
                    extraScriptLetters={customWords?.flatMap(w=>Array.from(w.word))}
                    guessedLetters={guessedLetters} 
                    correctLetters={correctLetters} 
                    onGuess={handleGuess} 
                    disabled={gameOver} 
                    language={inputLanguage}
                    letterSize={keyboardLetterSize}
                    rowCount={keyboardRowCount}
                    onRowCountChange={setKeyboardRowCount}
                    userSetRowCount={userSetRowCount}
                    showSignToggle={isCurrentWordSpecial && currentWord.category.includes("Teckenspråk Alfabet")}
                    onSignToggle={() => setSignAlphabetDragMode(true)}
                    geographyModePicker={isGeographyQuestion && !isCityQuestion}
                    geographyViewMode={geographyViewMode}
                    onBackToModePicker={isGeographyQuestion && !isCityQuestion && countryViewMode ? () => setCountryViewMode(null) : undefined}
                  />
                )}
              </>
            )}
          </div>
        </div>


        {/* Game Status Modal */}
        <GameStatus gameWon={gameWon} gameLost={gameLost} word={currentWord.word} isLetter={isSignAlphabet} onNewGame={startNewGame} language={uiLanguage} speechLanguage={answerLanguage} />

        </>}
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
              <WordClassCard wordClass={wordClassInfo} language={uiLanguage} onClose={closeWordClassInfo} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Challenge suggestions preserve independent word levels and clue settings. */}
        <ChallengeDialog.Root
          open={!soundPlay && !hasCustomWords && !isSharedCategory && !usesCategoryWordLevels(wordFilter) && showChallengeSuggestion}
          onOpenChange={(open) => {
            if (!open) { setShowChallengeSuggestion(false); setWinStreak(0); }
          }}
        >
          <ChallengeDialog.Portal>
            <ChallengeDialog.Overlay className="fixed inset-0 z-[10000] bg-[#fff8e7]/65 backdrop-blur-[2px]" />
            <ChallengeDialog.Content
              className="fixed left-1/2 top-1/2 z-[10001] w-[calc(100vw-2rem)] max-w-[540px] max-h-[calc(100dvh-2rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[28px] border-2 border-[#addfea] bg-[#fffbee] p-5 text-[#573b67] shadow-xl outline-none sm:p-7"
            >
              <ChallengeDialog.Close
                aria-label={gameText(uiLanguage, "Stäng", "Close", "Затвори")}
                className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#ffe19a] bg-white text-[#573b67] transition-colors hover:bg-[#fff2ca] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2bada8] focus-visible:ring-offset-2"
              >
                <X className="h-6 w-6" aria-hidden="true" />
              </ChallengeDialog.Close>
              <div aria-hidden="true" className="mb-2 text-center text-4xl">🏆</div>
              <ChallengeDialog.Title className="mx-10 text-center text-2xl font-black sm:text-3xl">
                {gameText(uiLanguage, "3 rätt i rad!", "3 in a row!", "3 узастопне!")}
              </ChallengeDialog.Title>
              <div aria-hidden="true" className="mx-auto mb-4 mt-2 h-1 w-36 rounded-full bg-[#ffc328]" />
              <ChallengeDialog.Description className="mb-5 text-center text-sm sm:text-base">
                {gameText(uiLanguage, "Vill du ha mer utmaning? Prova att:", "Want more challenge? Try:", "Желиш већи изазов? Пробај:")}
              </ChallengeDialog.Description>
              <ul className="mb-5 space-y-3 text-sm font-semibold sm:text-base">
                <li className="flex items-center gap-3">
                  <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#c5efd0] text-2xl">📚</span>
                  <div className="min-w-0">
                    <p>{gameText(uiLanguage, "Gå vidare till nästa ordnivå", "Move to the next word level", "Пређи на следећи ниво речи")}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs sm:text-sm">
                      <span className="rounded-full bg-[#fff1a5] px-3 py-1">{gameText(uiLanguage, "Lätt", "Easy", "Лако")}</span>
                      <span aria-hidden="true">→</span>
                      <span className="rounded-full bg-[#ffdad2] px-3 py-1">{gameText(uiLanguage, "Medel", "Medium", "Средње")}</span>
                      <span aria-hidden="true">→</span>
                      <span className="rounded-full bg-[#ead4fa] px-3 py-1">{gameText(uiLanguage, "Svår", "Hard", "Тешко")}</span>
                    </p>
                  </div>
                </li>
                <li className="flex items-center gap-3">
                  <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#ead4fa] text-2xl">🔮</span>
                  <span>{gameText(uiLanguage, "Byt till vaga ledtrådar", "Switch to vague hints", "Пробај нејасне наговештаје")}</span>
                </li>
                <li className="flex items-center gap-3">
                  <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#ffdad2] text-2xl">🙈</span>
                  <span>{gameText(uiLanguage, "Stäng av ledtrådarna helt", "Turn hints off entirely", "Искључи наговештаје")}</span>
                </li>
                <li className="flex items-center gap-3">
                  <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#ffcddd] text-2xl">❤️</span>
                  <span>{gameText(uiLanguage, "Minska antalet tillåtna fel", "Reduce allowed wrong guesses", "Смањи дозвољене грешке")}</span>
                </li>
                <li className="flex items-center gap-3">
                  <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#bcebf0] text-2xl">🌍</span>
                  <span>{gameText(uiLanguage, "Prova ledtrådar på engelska", "Try hints in English", "Пробај наговештаје на енглеском")}</span>
                </li>
              </ul>
              <p className="mb-4 text-center text-xs sm:text-sm">
                {gameText(uiLanguage, "Ändra under Svårighetsgrad.", "Change under Difficulty.", "Промени у подешавањима тежине.")}
              </p>
              <ChallengeDialog.Close asChild>
                <button type="button" className="min-h-12 w-full rounded-full bg-[#2bada8] px-5 py-3 text-base font-bold text-white transition-colors hover:bg-[#249791] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#573b67] focus-visible:ring-offset-2">
                  {gameText(uiLanguage, "Fortsätt spela", "Keep playing", "Настави игру")}
                </button>
              </ChallengeDialog.Close>
            </ChallengeDialog.Content>
          </ChallengeDialog.Portal>
        </ChallengeDialog.Root>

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
                {gameText(uiLanguage, "BRA JOBBAT!", "GREAT JOB!", "БРАВА!")}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      </div>
    </div>
  );
};
export default HangmanGame;












