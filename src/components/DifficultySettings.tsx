import { motion } from "framer-motion";
import { Sparkles, Lightbulb, LightbulbOff, Brain, Zap } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Button } from "./ui/button";
import { Slider } from "./ui/slider";
import { Switch } from "./ui/switch";
import { Difficulty } from "@/data/swedishWords";
import { HintDifficulty } from "@/utils/hintTransformer";
import { useState } from "react";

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
  // New props for unified control
  viewScale: number;
  onViewScaleChange: (scale: number) => void;
  keyboardLetterSize: number;
  onKeyboardLetterSizeChange: (size: number) => void;
  keyboardRowCount: number;
  onKeyboardRowCountChange: (count: number) => void;
  language: "sv" | "en" | "sr";
}

type ControlMode = "page" | "letters" | "rows";

// Slider går från 1 (supersvårt) till 10 (lätt) felgissningar
const getLabel = (guesses: number): {
  emoji: string;
  text: string;
} => {
  if (guesses === 1) return {
    emoji: "💀",
    text: "Supersvårt"
  };
  if (guesses <= 2) return {
    emoji: "🔥",
    text: "Mycket svårt"
  };
  if (guesses <= 4) return {
    emoji: "⭐",
    text: "Svårt"
  };
  if (guesses <= 6) return {
    emoji: "🌟",
    text: "Normal"
  };
  if (guesses <= 8) return {
    emoji: "🌈",
    text: "Lätt"
  };
  return {
    emoji: "✨",
    text: "Mycket lätt"
  };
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
  viewScale,
  onViewScaleChange,
  keyboardLetterSize,
  onKeyboardLetterSizeChange,
  keyboardRowCount,
  onKeyboardRowCountChange,
  language
}: DifficultySettingsProps) => {
  const currentLabel = getLabel(maxWrongGuesses);
  const [controlMode, setControlMode] = useState<ControlMode>("page");

  // Visa faktisk ordsvårighet baserat på difficulty prop
  const actualWordLevel = difficulty === "hard" ? "Svåra ord" : "Enkla ord";
  const wordEmoji = difficulty === "hard" ? "🔥" : "🌟";

  const handleSliderChange = (value: number[]) => {
    const newGuesses = value[0];
    onMaxWrongGuessesChange(newGuesses);

    // Stäng av superhard-läge om det var på
    if (isSuperHard) {
      onSuperHardToggle();
    }
  };

  // Control slider config
  const getSliderConfig = () => {
    switch (controlMode) {
      case "page":
        return { min: 50, max: 150, step: 10 };
      case "letters":
        return { min: 1, max: 5, step: 1 };
      case "rows":
        return { min: 3, max: 6, step: 1 };
    }
  };

  const getControlValue = () => {
    switch (controlMode) {
      case "page":
        return viewScale;
      case "letters":
        return keyboardLetterSize;
      case "rows":
        return keyboardRowCount;
    }
  };

  const handleControlChange = (value: number) => {
    switch (controlMode) {
      case "page":
        onViewScaleChange(value);
        break;
      case "letters":
        onKeyboardLetterSizeChange(value);
        break;
      case "rows":
        onKeyboardRowCountChange(value);
        break;
    }
  };

  const getDisplayValue = () => {
    switch (controlMode) {
      case "page":
        return `${viewScale}%`;
      case "letters":
        return `${keyboardLetterSize}x`;
      case "rows":
        return `${keyboardRowCount}`;
    }
  };

  const sliderConfig = getSliderConfig();

  return (
    <div className="flex items-center gap-1 sm:gap-2">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className={`rounded-full border-2 btn-bounce h-8 sm:h-10 px-3 sm:px-4 gap-2 ${maxWrongGuesses <= 2 ? "border-destructive/40 hover:border-destructive hover:bg-destructive/10" : "border-warning/40 hover:border-warning hover:bg-warning/10"}`}>
            <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-warning/20 flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-warning" />
            </div>
            <div className="flex flex-col items-start gap-0">
              <span className="font-semibold text-[10px] sm:text-xs leading-tight">Ändra Svårighetsgrad</span>
              <span className="text-[9px] sm:text-[10px] text-muted-foreground leading-tight">
                {wordEmoji} {actualWordLevel}
              </span>
            </div>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80 p-4 rounded-2xl" align="center">
          <motion.div initial={{
            opacity: 0,
            y: -10
          }} animate={{
            opacity: 1,
            y: 0
          }} className="space-y-5">
            <h3 className="font-bold text-lg text-foreground flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-warning" />
              Ändra Svårighetsgrad
            </h3>
            <p className="text-sm text-muted-foreground -mt-2">
              Välj antal felgissningar (1-10)
            </p>

            {/* Difficulty Slider */}
            <div className="space-y-4">
              <div className="flex justify-between text-xs text-muted-foreground px-1">
                <span>💀 Supersvårt (1)</span>
                <span>✨ Lätt (12)</span>
              </div>
              
              <Slider value={[maxWrongGuesses]} onValueChange={handleSliderChange} min={1} max={12} step={1} className="w-full" />
              
              {/* Current level display */}
              <motion.div key={maxWrongGuesses} initial={{
                opacity: 0,
                y: 5
              }} animate={{
                opacity: 1,
                y: 0
              }} className={`text-center p-3 rounded-xl ${maxWrongGuesses <= 2 ? "bg-destructive/10 border border-destructive/30" : "bg-accent/30 border border-accent/50"}`}>
                <span className="text-2xl">{currentLabel.emoji}</span>
                <p className="font-bold text-foreground">{currentLabel.text}</p>
                <p className="text-sm text-muted-foreground">{maxWrongGuesses} felgissningar tillåtna</p>
              </motion.div>
            </div>

            {/* Hint toggle */}
            <div className="pt-3 border-t border-border space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {showHint ? <Lightbulb className="w-4 h-4 text-info" /> : <LightbulbOff className="w-4 h-4 text-muted-foreground" />}
                  <span className="text-sm font-medium text-foreground">Visa ledtråd</span>
                </div>
                <Switch checked={showHint} onCheckedChange={onShowHintChange} />
              </div>
              
              {/* Hint difficulty selector - only show when hints are enabled */}
              {showHint && <div className="space-y-2">
                  <p className="text-xs text-muted-foreground">Ledtrådsssvårighet</p>
                  <div className="flex gap-2">
                    <Button size="sm" variant={hintDifficulty === "easy" ? "default" : "outline"} onClick={() => onHintDifficultyChange("easy")} className="flex-1 rounded-xl text-xs h-8">
                      <Zap className="w-3 h-3 mr-1" />
                      Tydliga
                    </Button>
                    <Button size="sm" variant={hintDifficulty === "hard" ? "default" : "outline"} onClick={() => onHintDifficultyChange("hard")} className="flex-1 rounded-xl text-xs h-8">
                      <Brain className="w-3 h-3 mr-1" />
                      Vaga
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {hintDifficulty === "easy" ? "Detaljerade ledtrådar och kategorier" : "Vaga ledtrådar och allmänna kategorier"}
                  </p>
                </div>}
            </div>

            {/* Word difficulty section - only show if not superhard */}
            {!isSuperHard && <div className="pt-3 border-t border-border space-y-2">
                <p className="text-sm font-medium text-foreground">Anpassa ordsvårighet</p>
                <div className="flex gap-2">
                  <Button size="sm" variant={difficulty === "easy" ? "default" : "outline"} onClick={() => onDifficultyChange("easy")} className="flex-1 rounded-xl">
                    🌟 Enkla ord
                  </Button>
                  <Button size="sm" variant={difficulty === "hard" ? "default" : "outline"} onClick={() => onDifficultyChange("hard")} className="flex-1 rounded-xl">
                    🔥 Svåra ord
                  </Button>
                </div>
              </div>}
          </motion.div>
        </PopoverContent>
      </Popover>

      {/* Horizontal unified control */}
      <div className="flex items-center gap-1 bg-white/90 dark:bg-card/90 backdrop-blur-sm rounded-full px-1.5 py-1 shadow-sm border border-border">
        {/* Mode selector buttons */}
        <button
          onClick={() => setControlMode("page")}
          className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full font-bold transition-all flex items-center justify-center text-white text-[4px] sm:text-[5px] ${
            controlMode === "page" 
              ? "bg-gradient-to-br from-blue-500 to-blue-600 shadow-sm ring-1 ring-blue-400" 
              : "bg-blue-400/70 hover:bg-blue-500/80"
          }`}
          title={language === "sv" ? "Zooma hela sidan" : language === "en" ? "Page zoom" : "Зум странице"}
        >
          SIDAN
        </button>
        <button
          onClick={() => setControlMode("rows")}
          className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full font-bold transition-all flex items-center justify-center text-white text-[4px] sm:text-[5px] ${
            controlMode === "rows" 
              ? "bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-sm ring-1 ring-emerald-400" 
              : "bg-emerald-400/70 hover:bg-emerald-500/80"
          }`}
          title={language === "sv" ? "Antal rader på tangentbordet" : language === "en" ? "Keyboard rows" : "Број редова"}
        >
          RADER
        </button>
        <button
          onClick={() => setControlMode("letters")}
          className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full font-bold transition-all flex items-center justify-center text-white text-[3px] sm:text-[4px] ${
            controlMode === "letters" 
              ? "bg-gradient-to-br from-orange-500 to-orange-600 shadow-sm ring-1 ring-orange-400" 
              : "bg-orange-400/70 hover:bg-orange-500/80"
          }`}
          title={language === "sv" ? "Bokstavsstorlek" : language === "en" ? "Letter size" : "Величина слова"}
        >
          ABCDE
        </button>
        
        {/* Horizontal slider */}
        <input
          type="range"
          min={sliderConfig.min}
          max={sliderConfig.max}
          step={sliderConfig.step}
          value={getControlValue()}
          onChange={(e) => handleControlChange(Number(e.target.value))}
          className="w-12 sm:w-16 h-1 appearance-none cursor-pointer rounded-full bg-gradient-to-r from-primary/30 to-accent/30"
        />
        
        {/* Value display */}
        <span className="text-[8px] sm:text-[10px] font-bold text-foreground min-w-[24px] text-center">
          {getDisplayValue()}
        </span>
      </div>
    </div>
  );
};

export default DifficultySettings;