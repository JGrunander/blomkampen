import { motion } from "framer-motion";
import { useState } from "react";
import { Sparkles, Lightbulb, LightbulbOff, Brain, Zap, Baby } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Button } from "./ui/button";
import { Slider } from "./ui/slider";
import { Switch } from "./ui/switch";
import { Difficulty } from "@/data/swedishWords";
import { HintDifficulty } from "@/utils/hintTransformer";

export type ToddlerInputMode = "drag" | "keyboard" | null;

interface DifficultySettingsProps {
  difficulty: Difficulty;
  maxWrongGuesses: number;
  onDifficultyChange: (difficulty: Difficulty) => void;
  onMaxWrongGuessesChange: (max: number) => void;
  onSuperHardToggle: () => void;
  isSuperHard: boolean;
  showHint: boolean;
  onShowHintChange: (show: boolean) => void;
  hintDifficulty: HintDifficulty;
  onHintDifficultyChange: (difficulty: HintDifficulty) => void;
  language?: "sv" | "en" | "sr";
  toddlerMode: boolean;
  onToddlerModeChange: (enabled: boolean) => void;
  toddlerInputMode: ToddlerInputMode;
  onToddlerInputModeChange: (mode: ToddlerInputMode) => void;
}

const getLabel = (guesses: number, language: "sv" | "en" | "sr"): { emoji: string; text: string } => {
  const labels = {
    sv: { superhard: "Supersvårt", veryhard: "Mycket svårt", hard: "Svårt", normal: "Normal", easy: "Lätt", veryeasy: "Mycket lätt" },
    en: { superhard: "Super hard", veryhard: "Very hard", hard: "Hard", normal: "Normal", easy: "Easy", veryeasy: "Very easy" },
    sr: { superhard: "Супер тешко", veryhard: "Веома тешко", hard: "Тешко", normal: "Нормално", easy: "Лако", veryeasy: "Веома лако" },
  };
  const l = labels[language];
  if (guesses === 1) return { emoji: "💀", text: l.superhard };
  if (guesses <= 2) return { emoji: "🔥", text: l.veryhard };
  if (guesses <= 4) return { emoji: "⭐", text: l.hard };
  if (guesses <= 6) return { emoji: "🌟", text: l.normal };
  if (guesses <= 8) return { emoji: "🌈", text: l.easy };
  return { emoji: "✨", text: l.veryeasy };
};

const DifficultySettings = ({
  difficulty,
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
  onToddlerModeChange,
  toddlerInputMode,
  onToddlerInputModeChange,
}: DifficultySettingsProps) => {
  const [open, setOpen] = useState(false);
  const currentLabel = getLabel(maxWrongGuesses, language);

  const t = {
    sv: {
      changeDifficulty: "Ändra svårighetsgrad:",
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
      toddlerDesc: "Babblarna utan att kunna förlora",
      toddlerActive: "Barn 1-3 år",
    },
    en: {
      changeDifficulty: "Change difficulty:",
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
  }[language];

  const actualWordLevel = toddlerMode ? t.toddlerActive : difficulty === "hard" ? t.hardWords : t.easyWords;
  const wordEmoji = toddlerMode ? "👶" : difficulty === "hard" ? "🔥" : "🌟";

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

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button 
          variant="outline" 
          size="sm" 
          className={`rounded-full border-2 btn-bounce h-9 sm:h-11 px-2.5 sm:px-3.5 gap-1.5 ${maxWrongGuesses <= 2 ? "border-destructive/40 hover:border-destructive hover:bg-destructive/10" : "border-warning/40 hover:border-warning hover:bg-warning/10"}`}
          title={t.changeDifficulty}
        >
          <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-warning flex-shrink-0" />
          <div className="flex flex-col items-start leading-none gap-1">
            <span className="text-xs sm:text-sm font-semibold whitespace-nowrap">{t.changeDifficulty}</span>
            <span className="text-xs sm:text-sm text-muted-foreground whitespace-nowrap">{wordEmoji} {actualWordLevel}</span>
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[26rem] p-3 rounded-2xl max-h-[85vh] overflow-y-auto" align="center">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
          <h3 className="font-bold text-base text-foreground flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-warning" />
            {t.title}
          </h3>

          {/* Toddler Mode Button */}
          <button
            onClick={() => onToddlerModeChange(!toddlerMode)}
            className={`w-full rounded-xl px-3 py-2 text-left transition-all -mt-1 ${
              toddlerMode 
                ? "bg-gradient-to-r from-pink-400 to-pink-300 text-white shadow-md shadow-pink-200/50" 
                : "bg-pink-50 border-2 border-pink-200 hover:border-pink-300 hover:bg-pink-100/60"
            }`}
          >
            <div className="flex items-center gap-1.5">
              <span className="text-base">👶</span>
              <span className="font-bold text-sm">{t.toddlerMode.replace("👶 ", "")}</span>
            </div>
            <p className={`text-xs mt-0.5 ${toddlerMode ? "text-white/80" : "text-pink-400"}`}>
              {t.toddlerDesc}
            </p>
          </button>

          {/* Toddler Input Mode selector - only shown when toddler mode is active */}
          {toddlerMode && (
            <div className="flex gap-2 -mt-1">
              <button
                onClick={() => handleToddlerInputModeSelect("keyboard")}
                className={`flex-1 rounded-xl px-2 py-2 text-center transition-all text-sm font-bold ${
                  toddlerInputMode === "keyboard"
                    ? "bg-gradient-to-r from-purple-400 to-purple-300 text-white shadow-md shadow-purple-200/50"
                    : "bg-purple-50 border-2 border-purple-200 hover:border-purple-300 hover:bg-purple-100/60 text-purple-600"
                }`}
              >
                <span className="text-base">⌨️</span>
                <p className="text-xs mt-0.5">
                  {language === "sv" ? "Tangentbord" : language === "en" ? "Keyboard" : "Тастатура"}
                </p>
              </button>
              <button
                onClick={() => handleToddlerInputModeSelect("drag")}
                className={`flex-1 rounded-xl px-2 py-2 text-center transition-all text-sm font-bold ${
                  toddlerInputMode === "drag"
                    ? "bg-gradient-to-r from-purple-400 to-purple-300 text-white shadow-md shadow-purple-200/50"
                    : "bg-purple-50 border-2 border-purple-200 hover:border-purple-300 hover:bg-purple-100/60 text-purple-600"
                }`}
              >
                <span className="text-base">✋</span>
                <p className="text-xs mt-0.5">
                  {language === "sv" ? "Dra & Släpp" : language === "en" ? "Drag & Drop" : "Превуци"}
                </p>
              </button>
            </div>
          )}

          <p className="text-sm text-muted-foreground -mt-2">
            {t.chooseWrong}
          </p>

          <div className="space-y-4">
            <div className="flex justify-between text-xs text-muted-foreground px-1">
              <span>💀 {t.superhard} (1)</span>
              <span>✨ {t.easy} (12)</span>
            </div>
            
            <Slider value={[maxWrongGuesses]} onValueChange={handleSliderChange} min={1} max={12} step={1} className="w-full" />
            
            <motion.div key={maxWrongGuesses} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className={`text-center p-2 rounded-xl ${maxWrongGuesses <= 2 ? "bg-destructive/10 border border-destructive/30" : "bg-accent/30 border border-accent/50"}`}>
              <span className="text-xl">{currentLabel.emoji}</span>
              <p className="font-bold text-sm text-foreground">{currentLabel.text}</p>
              <p className="text-xs text-muted-foreground">{maxWrongGuesses} {t.wrongAllowed}</p>
            </motion.div>
          </div>

          <div className="pt-3 border-t border-border space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {showHint ? <Lightbulb className="w-3.5 h-3.5 text-info" /> : <LightbulbOff className="w-3.5 h-3.5 text-muted-foreground" />}
                <span className="text-sm font-medium text-foreground">{t.showHint}</span>
              </div>
              <Switch checked={showHint} onCheckedChange={onShowHintChange} />
            </div>
            
            {showHint && <div className="space-y-2">
                <p className="text-xs text-muted-foreground">{t.hintDifficulty}</p>
                <div className="flex gap-2">
                  <Button size="sm" variant={hintDifficulty === "easy" ? "default" : "outline"} onClick={() => onHintDifficultyChange("easy")} className="flex-1 rounded-xl text-xs h-8">
                    <Zap className="w-2.5 h-2.5 mr-1" />
                    {t.clear}
                  </Button>
                  <Button size="sm" variant={hintDifficulty === "hard" ? "default" : "outline"} onClick={() => onHintDifficultyChange("hard")} className="flex-1 rounded-xl text-xs h-8">
                    <Brain className="w-2.5 h-2.5 mr-1" />
                    {t.vague}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  {hintDifficulty === "easy" ? t.hintEasyDesc : t.hintHardDesc}
                </p>
              </div>}
          </div>

          {!isSuperHard && <div className="pt-3 border-t border-border space-y-2">
              <p className="text-sm font-medium text-foreground">{t.wordDifficulty}</p>
              <div className="flex gap-2">
                <Button size="sm" variant={difficulty === "easy" ? "default" : "outline"} onClick={() => onDifficultyChange("easy")} className="flex-1 rounded-xl">
                  🌟 {t.easyWords}
                </Button>
                <Button size="sm" variant={difficulty === "hard" ? "default" : "outline"} onClick={() => onDifficultyChange("hard")} className="flex-1 rounded-xl">
                  🔥 {t.hardWords}
                </Button>
              </div>
            </div>}
        </motion.div>
      </PopoverContent>
    </Popover>
  );
};

export default DifficultySettings;
