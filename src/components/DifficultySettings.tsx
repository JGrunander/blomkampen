import { WORD_LEVELS, selectedWordLevels, toggleWordLevel, wordLevelLabels, type WordLevelSelection } from '@/utils/wordLevels';
import {isLegacyLanguage,localizeFields} from '@/content/gameLocale';
import { motion } from "framer-motion";
import { useId, useState } from "react";
import { Sparkles, Lightbulb, LightbulbOff, Brain, Zap, Baby, Lock, ChevronDown } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Button } from "./ui/button";
import { Slider } from "./ui/slider";
import { Switch } from "./ui/switch";
import { HintDifficulty } from "@/utils/hintTransformer";

export type ToddlerInputMode = "drag" | "keyboard" | null;

const noHardWordsText: Record<import('@/content/validation').ContentLanguage, string> = {
  sv: 'Byt eller utöka kategorierna för att kunna få svåra ord.',
  en: 'Change or add categories to get hard words.',
  sr: 'Промени или додај категорије да би добио тешке речи.',
  de: 'Wechsle die Kategorien oder füge weitere hinzu, um schwierige Wörter zu erhalten.',
  es: 'Cambia o añade categorías para obtener palabras difíciles.',
  'zh-Hans': '更换或添加类别，即可获得较难的词语。',
  ja: '難しい単語を出すには、カテゴリーを変えるか追加してください。',
  ko: '어려운 낱말을 받으려면 카테고리를 바꾸거나 더 선택하세요.',
  fr: 'Change de catégories ou ajoute-en pour obtenir des mots difficiles.',
  fi: 'Saat vaikeita sanoja, kun vaihdat tai lisäät kategorioita.',
  nb: 'Bytt eller legg til kategorier for å få vanskelige ord.',
  da: 'Skift eller tilføj kategorier for at få svære ord.',
};

const fixedCategoryLevelsText: Record<import('@/content/validation').ContentLanguage, string> = {
  sv: 'Den här kategorin har fasta nivåer. Välj Alla ord för att ändra ordsvårighet.',
  en: 'This category has fixed levels. Choose All words to change word difficulty.',
  sr: 'Ова категорија има фиксне нивое. Изабери Све речи да промениш тежину речи.',
  de: 'Diese Kategorie hat feste Stufen. Wähle Alle Wörter, um die Wortschwierigkeit zu ändern.',
  es: 'Esta categoría tiene niveles fijos. Elige Todas las palabras para cambiar la dificultad.',
  'zh-Hans': '这个类别的难度是固定的。选择“所有词语”可调整词语难度。',
  ja: 'このカテゴリーの難しさは固定です。「すべての単語」を選ぶと難しさを変えられます。',
  ko: '이 분류의 난이도는 정해져 있어요. 낱말 난이도를 바꾸려면 모든 낱말을 선택하세요.',
  fr: 'Cette catégorie a des niveaux fixes. Choisis Tous les mots pour changer la difficulté.',
  fi: 'Tämän kategorian tasot ovat kiinteät. Valitse Kaikki sanat, jos haluat vaihtaa vaikeustasoa.',
  nb: 'Denne kategorien har faste nivåer. Velg Alle ord for å endre ordvanskelighet.',
  da: 'Denne kategori har faste niveauer. Vælg Alle ord for at ændre ordenes sværhedsgrad.',
};

const gameTextForHints: Record<import('@/content/validation').ContentLanguage, string> = {
 da: "Ledetråd", fi: "Vihje", nb: "Hint", sv: "Ledtråd", en: "Hint", sr: "Наговештај", de: "Hinweis", es: "Pista",
 "zh-Hans": "提示", ja: "ヒント", ko: "힌트", fr: "Indice",
};


const playLabels: Record<import('@/content/validation').ContentLanguage, string> = {
  sv: "Spela", en: "Play", sr: "Играј", fi: "Pelaa", nb: "Spill", da: "Spil",
  de: "Spielen", es: "Jugar", fr: "Jouer", "zh-Hans": "开始游戏", ja: "プレイ", ko: "시작",
};

interface DifficultySettingsProps {
  /** Read-only when pupils play a teacher-shared list. */
  locked?: boolean;
  lockLabel?: string;
  onWithoutFailureChange?: (value: boolean) => void;
  withoutFailure?: boolean;
  mistakesLocked?: boolean;
  hintsOnly?: boolean;
  onPanelOpenChange?: (open: boolean) => void;
  wordLevelDisabled?: boolean;
  hintLevelDisabled?: boolean;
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
  lockLabel,
  onWithoutFailureChange,
  withoutFailure = false,
  mistakesLocked = false,
  hintsOnly = false,
  onPanelOpenChange,
  wordLevelDisabled = false,
  hintLevelDisabled = false,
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
  const [open, setPanelOpen] = useState(false);
  const [settingsAtOpen, setSettingsAtOpen] = useState<string | null>(null);
  const availabilityId = useId();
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
  const currentSettings = JSON.stringify([
    WORD_LEVELS.filter(level => selected.includes(level)),
    maxWrongGuesses, isSuperHard, withoutFailure, showHint, hintDifficulty,
    toddlerMode, toddlerInputMode,
  ]);
  const settingsChanged = settingsAtOpen !== null && settingsAtOpen !== currentSettings;
  const setOpen = (value: boolean) => {
    setSettingsAtOpen(value ? currentSettings : null);
    setPanelOpen(value);
    onPanelOpenChange?.(value);
  };
  const playLabel = playLabels[language];
  const levelLabels = wordLevelLabels[language];
  const available = { easy: hasEasyWords, medium: hasMediumWords, hard: hasHardWords };
  const levelAvailability = wordLevelDisabled
    ? fixedCategoryLevelsText[language]
    : !available.hard ? noHardWordsText[language] : undefined;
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
  const teacherLockedLabel=lockLabel ?? teacherLockedText[language];
  if (locked) {
    // No Popover or event handlers in pupil mode: the entire setting is teacher-owned.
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
            {wordEmoji} {selectedLevelLabel} · {hintDifficulty === "hard" ? t.vague : t.clear} · {withoutFailure ? (language === 'sv' ? 'Utan fel' : 'No mistakes counted') : `${maxWrongGuesses} ${t.wrongAllowed}`}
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
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="outline" 
          size="sm" 
          className={`difficulty-settings-trigger rounded-full border-2 btn-bounce h-11 sm:h-12 min-h-11 shrink-0 max-w-full py-0 px-2 sm:px-3 gap-1.5 sm:gap-2 whitespace-nowrap border-border hover:border-foreground/40 hover:bg-background`}
          title={t.changeDifficulty}
          aria-label={t.changeDifficulty + ' ' + selectedLevelLabel}
        >
          <Sparkles className="w-4 h-4 text-foreground shrink-0" aria-hidden="true" />
          <span className="text-xs sm:text-sm font-semibold whitespace-nowrap">
            {language === 'sv' ? 'Svårighet:' : t.title + ':'}
          </span>
          <span className="min-w-0 text-xs sm:text-sm font-bold">{selectedLevelLabel}</span>
          <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Button>
      </DialogTrigger>
      <DialogContent aria-describedby={undefined} style={{ inset: 0, margin: "auto", height: "fit-content", transform: "none" }} className="w-[calc(100vw-2rem)] max-w-sm max-h-[min(80dvh,36rem)] overflow-y-auto overscroll-contain rounded-2xl p-4 md:max-h-[calc(100dvh-48px)] md:max-w-[440px] md:p-5 lg:max-h-[calc(80dvh-38.4px)] lg:[zoom:1.25]">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
          <DialogTitle className="pr-6 font-bold text-base md:text-xl text-foreground flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-foreground" />
            {t.title}
          </DialogTitle>

          {onWithoutFailureChange && (
            <label className="flex items-center gap-3 rounded-xl border border-primary/25 p-3 font-semibold">
              <input type="checkbox" className="h-5 w-5 shrink-0 accent-primary"
                checked={withoutFailure} disabled={mistakesLocked}
                onChange={event => onWithoutFailureChange(event.target.checked)} />
              {language === "sv" ? "Spela utan att kunna få fel" : "Play without counting mistakes"}
            </label>
          )}

          {currentWordLevel && <p className="text-sm md:text-base font-semibold text-muted-foreground" data-testid="current-word-level">
            {selectedLevelLabel}
          </p>}

          {/* Anpassa ordsvårighet - överst */}
          {(!isSuperHard || wordLevelDisabled) && <div className="space-y-2">
              <p className="text-sm md:text-base font-semibold text-foreground">{t.wordDifficulty}</p>
              <div className="grid grid-cols-3 gap-2" role="group" aria-label={t.wordDifficulty}
                aria-describedby={levelAvailability ? availabilityId : undefined}>
                {WORD_LEVELS.map(level => <Button key={level} size="sm"
                  disabled={wordLevelDisabled || !available[level]}
                  aria-pressed={!wordLevelDisabled && selected.includes(level)}
                  variant="outline"
                  onClick={() => onDifficultyChange(toggleWordLevel(difficulty, level))}
                  className={`rounded-xl md:min-h-10 md:text-[15px] disabled:opacity-40 ${!wordLevelDisabled && selected.includes(level) ? `${levelBadgeClasses[level]} border-foreground/60 ring-1 ring-foreground/30` : ""}`}>
                  {levelLabels[level]}
                </Button>)}
              </div>
              <Button size="sm" disabled={wordLevelDisabled || !Object.values(available).some(Boolean)}
                aria-pressed={!wordLevelDisabled && selected.length === 3}
                variant="outline"
                onClick={() => onDifficultyChange([...WORD_LEVELS])} className={`w-full rounded-xl bg-transparent md:min-h-10 md:text-[15px] ${!wordLevelDisabled && selected.length === 3 ? "border-foreground/60 ring-1 ring-foreground/30" : ""}`}>
                {levelLabels.all}
              </Button>
              {levelAvailability && <p id={availabilityId} className="text-sm text-muted-foreground" role="status">
                {levelAvailability}
              </p>}
            </div>}

          {/* Visa ledtråd - med grön färg */}
          <div className="space-y-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {showHint ? <Lightbulb className="w-4 h-4 text-emerald-500" /> : <LightbulbOff className="w-4 h-4 text-muted-foreground" />}
                <span className="text-sm md:text-base font-semibold text-foreground">{t.showHint}</span>
              </div>
              <Switch checked={showHint} onCheckedChange={onShowHintChange} className="data-[state=checked]:bg-emerald-500" />
            </div>
            
            {showHint && <div className="space-y-2">
                <p className="text-xs md:text-[15px] font-semibold text-muted-foreground">{t.hintDifficulty}</p>
                <div className="flex gap-2">
                  <Button size="sm" disabled={hintLevelDisabled} aria-pressed={!hintLevelDisabled && hintDifficulty === "easy"} variant={!hintLevelDisabled && hintDifficulty === "easy" ? "default" : "outline"} onClick={() => onHintDifficultyChange("easy")} className={`flex-1 rounded-xl text-xs h-8 md:h-10 md:text-[15px] ${!hintLevelDisabled && hintDifficulty === "easy" ? "bg-emerald-500 hover:bg-emerald-600 text-white" : ""}`}>
                    <Zap className="w-2.5 h-2.5 mr-1" />
                    {t.clear}
                  </Button>
                  <Button size="sm" disabled={hintLevelDisabled} aria-pressed={!hintLevelDisabled && hintDifficulty === "hard"} variant={!hintLevelDisabled && hintDifficulty === "hard" ? "default" : "outline"} onClick={() => onHintDifficultyChange("hard")} className={`flex-1 rounded-xl text-xs h-8 md:h-10 md:text-[15px] ${!hintLevelDisabled && hintDifficulty === "hard" ? "bg-emerald-500 hover:bg-emerald-600 text-white" : ""}`}>
                    <Brain className="w-2.5 h-2.5 mr-1" />
                    {t.vague}
                  </Button>
                </div>
                {!hintLevelDisabled && <p className="text-xs md:text-[15px] font-semibold text-muted-foreground">
                  {hintDifficulty === "easy" ? t.hintEasyDesc : t.hintHardDesc}
                </p>}
              </div>}
          </div>

          <div className="pt-3 border-t border-border space-y-2">
            <p className="text-sm md:text-base font-semibold text-muted-foreground">
              {t.chooseWrong}
            </p>

            <div className="space-y-4">
              <div className="flex justify-between text-xs md:text-[15px] font-semibold text-muted-foreground px-1">
                <span>💀 {t.superhard} (1)</span>
                <span>✨ {t.easy} (12)</span>
              </div>
              
              <Slider disabled={withoutFailure || mistakesLocked} value={[maxWrongGuesses]} onValueChange={handleSliderChange} min={1} max={12} step={1} className="w-full" />
              
              <motion.div key={maxWrongGuesses} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className={`text-center p-2 rounded-xl ${maxWrongGuesses <= 2 ? "bg-destructive/10 border border-destructive/30" : "bg-accent/30 border border-accent/50"}`}>
                <span className="text-xl">{currentLabel.emoji}</span>
                <p className="font-bold text-sm md:text-base text-foreground">{currentLabel.text}</p>
                <p className="text-xs md:text-[15px] font-semibold text-muted-foreground">{maxWrongGuesses} {t.wrongAllowed}</p>
              </motion.div>
            </div>
          </div>
        </motion.div>
        <div className="sticky bottom-0 bg-background pt-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(false)}
            className={`min-h-11 w-full rounded-xl border font-bold ${settingsChanged
              ? "border-purple-700 bg-purple-700 text-white hover:bg-purple-800 hover:text-white"
              : "border-purple-500/45 bg-transparent shadow-none text-purple-800 hover:border-purple-700 hover:bg-transparent hover:text-purple-900"}`}
          >
            {playLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DifficultySettings;




