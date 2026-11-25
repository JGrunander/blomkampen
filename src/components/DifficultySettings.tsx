import { WORD_LEVELS, selectedWordLevels, toggleWordLevel, wordLevelLabels, type WordLevelSelection } from '@/utils/wordLevels';
import {gameText,isLegacyLanguage,localizeFields} from '@/content/gameLocale';
import { motion } from "framer-motion";
import { useRef, useState } from "react";
import { Sparkles, Lightbulb, LightbulbOff, Brain, Zap, Baby, Lock, ChevronDown, X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { Button } from "./ui/button";
import { Slider } from "./ui/slider";
import { Switch } from "./ui/switch";
import { HintDifficulty } from "@/utils/hintTransformer";

export type ToddlerInputMode = "drag" | "keyboard" | null;

const gameTextForHints: Record<import('@/content/validation').ContentLanguage, string> = {
 da: "Ledetråd", fi: "Vihje", nb: "Hint", sv: "Ledtråd", en: "Hint", sr: "Наговештај", de: "Hinweis", es: "Pista",
 "zh-Hans": "提示", ja: "ヒント", ko: "힌트", fr: "Indice",
};


interface DifficultySettingsProps {
  /** Read-only when pupils play a teacher-shared list. */
  locked?: boolean;
  hintsOnly?: boolean;
  wordLevelDisabled?: boolean;
  difficulty: WordLevelSelection;
  currentWordLevel?: (typeof WORD_LEVELS)[number];
  hasEasyWords?: boolean;
  hasHardWords?: boolean;
  hasMediumWords?: boolean;
  maxWrongGuesses: number;
  onDifficultyChange: (difficulty: WordLevelSelection) => void;
  onMaxWrongGuessesChange: (max: number) => void;
  onSuperHardToggle: () => void;
  isSuperHard: boolean;
  showHint: boolean;
  onShowHintChange: (show: boolean) => void;
  hintDifficulty: HintDifficulty;
  onHintDifficultyChange: (difficulty: HintDifficulty) => void;
  language?: import('@/content/validation').ContentLanguage;
  toddlerMode: boolean;
  showToddlerAge?: boolean;
  onToddlerModeChange: (enabled: boolean) => void;
  toddlerInputMode: ToddlerInputMode;
  onToddlerInputModeChange: (mode: ToddlerInputMode) => void;
}

const getLabel = (guesses: number, language: import('@/content/validation').ContentLanguage): { emoji: string; text: string } => {
  const labels = {
    sv: { superhard: "Supersvårt", veryhard: "Mycket svårt", hard: "Svårt", normal: "Normal", easy: "Lätt", veryeasy: "Mycket lätt" },
    en: { superhard: "Super hard", veryhard: "Very hard", hard: "Hard", normal: "Normal", easy: "Easy", veryeasy: "Very easy" },
    sr: { superhard: "Супер тешко", veryhard: "Веома тешко", hard: "Тешко", normal: "Нормално", easy: "Лако", veryeasy: "Веома лако" },
  };
  const l = isLegacyLanguage(language)?labels[language]:localizeFields(language,labels.en);
  if (guesses === 1) return { emoji: "💀", text: l.superhard };
  if (guesses <= 2) return { emoji: "🔥", text: l.veryhard };
  if (guesses <= 4) return { emoji: "⭐", text: l.hard };
  if (guesses <= 6) return { emoji: "🌟", text: l.normal };
  if (guesses <= 8) return { emoji: "🌈", text: l.easy };
  return { emoji: "✨", text: l.veryeasy };
};

const DifficultySettings = ({
  locked = false,
  hintsOnly = false,
  wordLevelDisabled = false,
  difficulty,
  currentWordLevel,
  hasEasyWords = true,
  hasHardWords = true,
  hasMediumWords = true,
  maxWrongGuesses,
  onDifficultyChange,
  onMaxWrongGuessesChange,
  onSuperHardToggle,
  isSuperHard,
  showHint,
  onShowHintChange,
  hintDifficulty,
  onHintDifficultyChange,
  language = "sv",
  toddlerMode,
  showToddlerAge = false,
  onToddlerModeChange,
  toddlerInputMode,
  onToddlerInputModeChange,
}: DifficultySettingsProps) => {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const currentLabel = getLabel(maxWrongGuesses, language);

  const text = {
    sv: {
      changeDifficulty: "Ändra svårighetsgrad:",
      teacherLocked: "Låst av läraren",
      easyWords: "Enkla ord",
      hardWords: "Svåra ord",
      title: "Ändra svårighetsgrad",
      chooseWrong: "Välj antal felgissningar (1-12)",
      superhard: "Supersvårt",
      easy: "Lätt",
      wrongAllowed: "felgissningar tillåtna",
      showHint: "Visa ledtråd",
      hintDifficulty: "Ledtrådssvårighet",
      clear: "Tydliga",
      vague: "Vaga",
      hintEasyDesc: "Detaljerade ledtrådar och kategorier",
      hintHardDesc: "Vaga ledtrådar och allmänna kategorier",
      wordDifficulty: "Anpassa ordsvårighet",
      toddlerMode: "👶 Barn 1-3 år",
      toddlerDesc: "Träna stavning med Babblarna",
      toddlerActive: "Barn 1-3 år",
    },
    en: {
      changeDifficulty: "Change difficulty:",
      teacherLocked: "Locked by teacher",
      easyWords: "Easy words",
      hardWords: "Hard words",
      title: "Change difficulty",
      chooseWrong: "Choose number of wrong guesses (1-12)",
      superhard: "Super hard",
      easy: "Easy",
      wrongAllowed: "wrong guesses allowed",
      showHint: "Show hint",
      hintDifficulty: "Hint difficulty",
      clear: "Clear",
      vague: "Vague",
      hintEasyDesc: "Detailed hints and categories",
      hintHardDesc: "Vague hints and general categories",
      wordDifficulty: "Adjust word difficulty",
      toddlerMode: "👶 Ages 1-3",
      toddlerDesc: "Babblarna without losing",
      toddlerActive: "Ages 1-3",
    },
    sr: {
      changeDifficulty: "Промени тежину:",
      teacherLocked: "Закључано од наставника",
      easyWords: "Лаке речи",
      hardWords: "Тешке речи",
      title: "Промени тежину",
      chooseWrong: "Изабери број грешака (1-12)",
      superhard: "Супер тешко",
      easy: "Лако",
      wrongAllowed: "дозвољених грешака",
      showHint: "Прикажи наговештај",
      hintDifficulty: "Тежина наговештаја",
      clear: "Јасни",
      vague: "Нејасни",
      hintEasyDesc: "Детаљни наговештаји и категорије",
      hintHardDesc: "Нејасни наговештаји и опште категорије",
      wordDifficulty: "Подеси тежину речи",
      toddlerMode: "👶 Деца 1-3 год",
      toddlerDesc: "Баблarna без губљења",
      toddlerActive: "Деца 1-3 год",
    },
  };
  const t = isLegacyLanguage(language)?text[language]:localizeFields(language,text.en);

  const selected = selectedWordLevels(difficulty);
  const levelLabels = wordLevelLabels[language];
  const available = { easy: hasEasyWords, medium: hasMediumWords, hard: hasHardWords };
  const selectedLevelLabel = wordLevelDisabled ? t.wordDifficulty : toddlerMode && showToddlerAge ? t.toddlerActive : selected.length === 3 ? (language === 'sv' ? 'Alla' : levelLabels.all) : selected.map(level => levelLabels[level]).join(' + ');
  const levelBadgeClasses = {
    easy: "bg-transparent text-foreground",
    medium: "bg-transparent text-foreground",
    hard: "bg-transparent text-foreground",
  };
  const wordEmoji = toddlerMode && showToddlerAge ? "👶" : difficulty === "hard" ? "🔥" : "🌟";

  const handleSliderChange = (value: number[]) => {
    const newGuesses = value[0];
    onMaxWrongGuessesChange(newGuesses);
    if (isSuperHard) {
      onSuperHardToggle();
    }
  };

  const handleToddlerInputModeSelect = (mode: "drag" | "keyboard") => {
    onToddlerInputModeChange(mode);
    setOpen(false);
  };

  const teacherLockedText:Record<import('@/content/validation').ContentLanguage,string>={
    da:"Låst af læreren",fi:"Opettajan lukitsema",nb:"Låst av læreren",sv:"Låst av läraren",en:"Locked by teacher",sr:"Закључано од наставника",
    de:"Von der Lehrkraft gesperrt",es:"Bloqueado por el docente",
    "zh-Hans":"由教师锁定",ja:"先生が設定を固定",ko:"선생님이 설정을 잠갔어요",fr:"Verrouillé par l'enseignant",
  };
  const teacherLockedLabel=teacherLockedText[language];
  if (locked) {
    // No dialog or event handlers in pupil mode: the entire setting is teacher-owned.
    return (
      <div
        data-testid="teacher-locked-difficulty"
        role="status"
        aria-label={teacherLockedLabel}
        className="flex min-h-11 min-w-0 max-w-full items-center gap-2 rounded-full border-2 border-border bg-background/95 px-3 py-1.5 shadow-sm"
      >
        <Sparkles className="h-5 w-5 shrink-0 text-foreground" aria-hidden="true" />
        <div className="min-w-0 text-left leading-tight">
          <span className="block text-sm font-semibold">{teacherLockedLabel}</span>
          <span className="block text-xs text-muted-foreground">
            {wordEmoji} {selectedLevelLabel} · {hintDifficulty === "hard" ? t.vague : t.clear} · {maxWrongGuesses} {t.wrongAllowed}
          </span>
        </div>
        <Lock className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      </div>
    );
  }

  if (hintsOnly) {
    const label = gameTextForHints[language] ?? gameTextForHints.en;
    return <Button variant="outline" className="difficulty-settings-trigger rounded-full border-2 border-border h-10 sm:h-12 px-3 sm:px-4 gap-2"
      onClick={() => onHintDifficultyChange(hintDifficulty === "easy" ? "hard" : "easy")}
      aria-label={label + ": " + (hintDifficulty === "hard" ? t.vague : t.clear)}>
      <Lightbulb className="w-5 h-5 text-foreground" />
      <span>{label}: {hintDifficulty === "hard" ? t.vague : t.clear}</span>
    </Button>;
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button 
          ref={triggerRef}
          variant="outline"
          size="sm" 
          className={`difficulty-settings-trigger rounded-full border-2 btn-bounce h-11 sm:h-12 min-h-11 shrink-0 max-w-full py-0 px-2 sm:px-3 gap-1.5 sm:gap-2 whitespace-nowrap border-border hover:border-foreground/40 hover:bg-background ${language === "sv" ? "w-[268px]" : ""}`}
          title={t.changeDifficulty}
          aria-label={t.changeDifficulty + ' ' + selectedLevelLabel}
        >
          <Sparkles className="w-4 h-4 text-foreground shrink-0" aria-hidden="true" />
          {language === "sv" ? (
            <strong className="flex min-w-0 flex-1 items-center justify-between gap-1 text-left">
              <span className="min-w-0 whitespace-normal text-xs leading-tight max-[600px]:text-[10px] sm:text-sm [overflow-wrap:anywhere]">
                {t.title}
              </span>
              <span className="max-w-[48%] rounded-full bg-[#4d2461] px-1.5 py-1 text-center text-xs font-bold leading-none whitespace-normal text-white max-[600px]:text-[10px] [overflow-wrap:anywhere]">
                {selectedLevelLabel.replace(/ \+ /g, " · ")}
              </span>
            </strong>
          ) : (
            <>
              <span className="text-xs sm:text-sm font-semibold whitespace-nowrap">
                {t.title + ":"}
              </span>
              <span className="flex min-w-0 items-center gap-1 whitespace-nowrap">
                {wordLevelDisabled || (toddlerMode && showToddlerAge) ? (
                  <span className="inline-flex min-h-7 items-center justify-center rounded-full bg-transparent px-2 text-xs sm:text-sm font-bold text-foreground">{selectedLevelLabel}</span>
                ) : selected.length === 3 ? (
                  <span className="inline-flex min-h-7 items-center justify-center rounded-full px-2 text-xs sm:text-sm font-bold text-foreground">
                    {selectedLevelLabel}
                  </span>
                ) : selected.map(level => (
                  <span key={level} className={`inline-flex min-h-7 min-w-[3.25rem] sm:min-w-[3.75rem] items-center justify-center rounded-full px-1.5 text-xs sm:text-sm font-bold leading-none ${levelBadgeClasses[level]}`}>
                    {levelLabels[level]}
                  </span>
                ))}
              </span>
            </>
          )}
          <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[10000]" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-1/2 z-[10001] max-h-[85dvh] w-[26rem] max-w-[calc(100vw-1rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border bg-popover p-3 text-popover-foreground shadow-md"
          onCloseAutoFocus={event => {
            const trigger = triggerRef.current;
            if (!trigger || trigger.getClientRects().length) return;
            const settingsButton = trigger.closest("[data-game-settings-overlay]")?.previousElementSibling;
            if (settingsButton instanceof HTMLButtonElement) {
              event.preventDefault();
              settingsButton.focus();
            }
          }}
        >
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
            <Dialog.Title className="flex items-center gap-1.5 pr-10 text-base font-bold text-foreground">
              <Sparkles className="w-3.5 h-3.5 text-foreground" />
              {t.title}
            </Dialog.Title>
            <Dialog.Close className="absolute right-0 top-0 grid size-9 place-items-center rounded-full hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring" aria-label={gameText(language, "Stäng", "Close", "Затвори")}>
              <X className="size-4" aria-hidden="true" />
            </Dialog.Close>

            {currentWordLevel && <p className="text-sm font-semibold text-muted-foreground" data-testid="current-word-level">
              {levelLabels[currentWordLevel]}
            </p>}

            {/* Anpassa ordsvårighet - överst */}
            {(!isSuperHard || wordLevelDisabled) && <div className="space-y-2">
                <p className="text-sm font-semibold text-foreground">{t.wordDifficulty}</p>
                <div className="grid grid-cols-3 gap-2" role="group" aria-label={t.wordDifficulty}>
                  {WORD_LEVELS.map(level => <Button key={level} size="sm"
                    disabled={wordLevelDisabled || !available[level]}
                    aria-pressed={!wordLevelDisabled && selected.includes(level)}
                    variant="outline"
                    onClick={() => onDifficultyChange(toggleWordLevel(difficulty, level))}
                    className={`rounded-xl disabled:opacity-40 ${!wordLevelDisabled && selected.includes(level) ? `${levelBadgeClasses[level]} border-foreground/60 ring-1 ring-foreground/30` : ""}`}>
                    {levelLabels[level]}
                  </Button>)}
                </div>
                <Button size="sm" disabled={wordLevelDisabled || !Object.values(available).some(Boolean)}
                  aria-pressed={!wordLevelDisabled && selected.length === 3}
                  variant="outline"
                  onClick={() => onDifficultyChange([...WORD_LEVELS])} className={`w-full rounded-xl bg-transparent ${!wordLevelDisabled && selected.length === 3 ? "border-foreground/60 ring-1 ring-foreground/30" : ""}`}>
                  {levelLabels.all}
                </Button>
              </div>}

            {/* Visa ledtråd - med grön färg */}
            <div className="space-y-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {showHint ? <Lightbulb className="w-4 h-4 text-emerald-500" /> : <LightbulbOff className="w-4 h-4 text-muted-foreground" />}
                  <span className="text-sm font-semibold text-foreground">{t.showHint}</span>
                </div>
                <Switch checked={showHint} onCheckedChange={onShowHintChange} className="data-[state=checked]:bg-emerald-500" />
              </div>
              
              {showHint && <div className="space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground">{t.hintDifficulty}</p>
                  <div className="flex gap-2">
                    <Button size="sm" variant={hintDifficulty === "easy" ? "default" : "outline"} onClick={() => onHintDifficultyChange("easy")} className={`flex-1 rounded-xl text-xs h-8 ${hintDifficulty === "easy" ? "bg-emerald-500 hover:bg-emerald-600 text-white" : ""}`}>
                      <Zap className="w-2.5 h-2.5 mr-1" />
                      {t.clear}
                    </Button>
                    <Button size="sm" variant={hintDifficulty === "hard" ? "default" : "outline"} onClick={() => onHintDifficultyChange("hard")} className={`flex-1 rounded-xl text-xs h-8 ${hintDifficulty === "hard" ? "bg-emerald-500 hover:bg-emerald-600 text-white" : ""}`}>
                      <Brain className="w-2.5 h-2.5 mr-1" />
                      {t.vague}
                    </Button>
                  </div>
                  <p className="text-xs font-semibold text-muted-foreground">
                    {hintDifficulty === "easy" ? t.hintEasyDesc : t.hintHardDesc}
                  </p>
                </div>}
            </div>

            <div className="pt-3 border-t border-border space-y-2">
              <p className="text-sm font-semibold text-muted-foreground">
                {t.chooseWrong}
              </p>

              <div className="space-y-4">
                <div className="flex justify-between text-xs font-semibold text-muted-foreground px-1">
                  <span>💀 {t.superhard} (1)</span>
                  <span>✨ {t.easy} (12)</span>
                </div>
                
                <Slider value={[maxWrongGuesses]} onValueChange={handleSliderChange} min={1} max={12} step={1} className="w-full" />
                
                <motion.div key={maxWrongGuesses} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className={`text-center p-2 rounded-xl ${maxWrongGuesses <= 2 ? "bg-destructive/10 border border-destructive/30" : "bg-accent/30 border border-accent/50"}`}>
                  <span className="text-xl">{currentLabel.emoji}</span>
                  <p className="font-bold text-sm text-foreground">{currentLabel.text}</p>
                  <p className="text-xs font-semibold text-muted-foreground">{maxWrongGuesses} {t.wrongAllowed}</p>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default DifficultySettings;




