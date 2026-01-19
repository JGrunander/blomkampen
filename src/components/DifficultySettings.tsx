import { motion } from "framer-motion";
import { Sparkles, Lightbulb, LightbulbOff, Brain, Zap } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./ui/popover";
import { Button } from "./ui/button";
import { Slider } from "./ui/slider";
import { Switch } from "./ui/switch";
import { Difficulty } from "@/data/swedishWords";
import { HintDifficulty } from "@/utils/hintTransformer";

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
}

// Slider går från 1 (supersvårt) till 10 (lätt) felgissningar
const getLabel = (guesses: number): { emoji: string; text: string } => {
  if (guesses === 1) return { emoji: "💀", text: "Supersvårt" };
  if (guesses <= 2) return { emoji: "🔥", text: "Mycket svårt" };
  if (guesses <= 4) return { emoji: "⭐", text: "Svårt" };
  if (guesses <= 6) return { emoji: "🌟", text: "Normal" };
  if (guesses <= 8) return { emoji: "🌈", text: "Lätt" };
  return { emoji: "✨", text: "Mycket lätt" };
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
}: DifficultySettingsProps) => {
  const currentLabel = getLabel(maxWrongGuesses);
  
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

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={`rounded-xl border-2 btn-bounce h-auto py-2 px-3 ${
            maxWrongGuesses <= 2
              ? "border-destructive/50 hover:border-destructive hover:bg-destructive/10"
              : "border-warning/50 hover:border-warning hover:bg-warning/10"
          }`}
        >
          <div className="flex flex-col items-start gap-0.5">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              <span className="font-semibold text-xs">Ändra svårighetsgrad</span>
            </div>
            <span className="text-[10px] text-muted-foreground leading-tight">
              {wordEmoji} {actualWordLevel} • {maxWrongGuesses} felgissningar
            </span>
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-4 rounded-2xl" align="center">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          <h3 className="font-bold text-lg text-foreground flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-warning" />
            Ändra svårighetsgrad
          </h3>
          <p className="text-sm text-muted-foreground -mt-2">
            Välj antal felgissningar (1-10)
          </p>

          {/* Difficulty Slider */}
          <div className="space-y-4">
            <div className="flex justify-between text-xs text-muted-foreground px-1">
              <span>💀 Supersvårt (1)</span>
              <span>✨ Lätt (10)</span>
            </div>
            
            <Slider
              value={[maxWrongGuesses]}
              onValueChange={handleSliderChange}
              min={1}
              max={10}
              step={1}
              className="w-full"
            />
            
            {/* Current level display */}
            <motion.div
              key={maxWrongGuesses}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className={`text-center p-3 rounded-xl ${
                maxWrongGuesses <= 2 
                  ? "bg-destructive/10 border border-destructive/30" 
                  : "bg-accent/30 border border-accent/50"
              }`}
            >
              <span className="text-2xl">{currentLabel.emoji}</span>
              <p className="font-bold text-foreground">{currentLabel.text}</p>
              <p className="text-sm text-muted-foreground">{maxWrongGuesses} felgissningar tillåtna</p>
            </motion.div>
          </div>

          {/* Hint toggle */}
          <div className="pt-3 border-t border-border space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {showHint ? (
                  <Lightbulb className="w-4 h-4 text-info" />
                ) : (
                  <LightbulbOff className="w-4 h-4 text-muted-foreground" />
                )}
                <span className="text-sm font-medium text-foreground">Visa ledtråd</span>
              </div>
              <Switch
                checked={showHint}
                onCheckedChange={onShowHintChange}
              />
            </div>
            
            {/* Hint difficulty selector - only show when hints are enabled */}
            {showHint && (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">Ledtrådsssvårighet</p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant={hintDifficulty === "easy" ? "default" : "outline"}
                    onClick={() => onHintDifficultyChange("easy")}
                    className="flex-1 rounded-xl text-xs h-8"
                  >
                    <Zap className="w-3 h-3 mr-1" />
                    Tydliga
                  </Button>
                  <Button
                    size="sm"
                    variant={hintDifficulty === "hard" ? "default" : "outline"}
                    onClick={() => onHintDifficultyChange("hard")}
                    className="flex-1 rounded-xl text-xs h-8"
                  >
                    <Brain className="w-3 h-3 mr-1" />
                    Vaga
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  {hintDifficulty === "easy" 
                    ? "Detaljerade ledtrådar och kategorier" 
                    : "Vaga ledtrådar och allmänna kategorier"}
                </p>
              </div>
            )}
          </div>

          {/* Word difficulty section - only show if not superhard */}
          {!isSuperHard && (
            <div className="pt-3 border-t border-border space-y-2">
              <p className="text-sm font-medium text-foreground">Anpassa ordsvårighet</p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant={difficulty === "easy" ? "default" : "outline"}
                  onClick={() => onDifficultyChange("easy")}
                  className="flex-1 rounded-xl"
                >
                  🌟 Enkla ord
                </Button>
                <Button
                  size="sm"
                  variant={difficulty === "hard" ? "default" : "outline"}
                  onClick={() => onDifficultyChange("hard")}
                  className="flex-1 rounded-xl"
                >
                  🔥 Svåra ord
                </Button>
              </div>
            </div>
          )}
        </motion.div>
      </PopoverContent>
    </Popover>
  );
};

export default DifficultySettings;
