import { motion } from "framer-motion";
import { Sparkles, Skull } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./ui/popover";
import { Button } from "./ui/button";
import { Slider } from "./ui/slider";
import { Difficulty } from "@/data/swedishWords";

interface DifficultySettingsProps {
  difficulty: Difficulty;
  maxWrongGuesses: number;
  onDifficultyChange: (difficulty: Difficulty) => void;
  onMaxWrongGuessesChange: (max: number) => void;
  onSuperHardToggle: () => void;
  isSuperHard: boolean;
}

// Slider steps: 0=Lätt (10 chanser), 1=Normal (6), 2=Svårt (3), 3=Supersvårt (1 chans, 2 blad)
const sliderToGuesses = (value: number): number => {
  switch (value) {
    case 0: return 10; // Lätt
    case 1: return 6; // Normal
    case 2: return 3; // Svårt
    case 3: return 1; // Supersvårt - 1 fel tillåtet (= 2 blad, 1 livlina)
    default: return 6;
  }
};

const guessesToSlider = (guesses: number, isSuperHard: boolean): number => {
  if (isSuperHard) return 3;
  if (guesses >= 10) return 0;
  if (guesses >= 6) return 1;
  if (guesses >= 3) return 2;
  return 3;
};

const getLabel = (value: number): { emoji: string; text: string; description: string; wordLevel: string } => {
  switch (value) {
    case 0: return { emoji: "🌟", text: "Lätt", description: "10 felgissningar", wordLevel: "Enkla ord" };
    case 1: return { emoji: "⭐", text: "Normal", description: "6 felgissningar", wordLevel: "Blandade ord" };
    case 2: return { emoji: "🔥", text: "Svårt", description: "3 felgissningar", wordLevel: "Svåra ord" };
    case 3: return { emoji: "💀", text: "Supersvårt", description: "1 livlina (2 blad)", wordLevel: "Svåra ord" };
    default: return { emoji: "⭐", text: "Normal", description: "6 felgissningar", wordLevel: "Blandade ord" };
  }
};

const DifficultySettings = ({
  difficulty,
  maxWrongGuesses,
  onDifficultyChange,
  onMaxWrongGuessesChange,
  onSuperHardToggle,
  isSuperHard,
}: DifficultySettingsProps) => {
  const currentSliderValue = guessesToSlider(maxWrongGuesses, isSuperHard);
  const currentLabel = getLabel(currentSliderValue);
  
  // Visa faktisk ordsvårighet baserat på difficulty prop, inte slider-värdet
  const actualWordLevel = difficulty === "hard" ? "Svåra ord" : "Enkla ord";
  const wordEmoji = difficulty === "hard" ? "🔥" : "🌟";

  const handleSliderChange = (value: number[]) => {
    const newValue = value[0];
    const newGuesses = sliderToGuesses(newValue);
    
    if (newValue === 0) {
      // Supersvårt
      if (!isSuperHard) {
        onSuperHardToggle();
      }
    } else {
      // Normal difficulty
      if (isSuperHard) {
        onSuperHardToggle();
      }
      onMaxWrongGuessesChange(newGuesses);
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={`rounded-xl border-2 btn-bounce h-auto py-2 px-3 ${
            isSuperHard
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
              {wordEmoji} {actualWordLevel} • {currentLabel.description}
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
            Välj hur svåra ord och hur många chanser du får
          </p>

          {/* Difficulty Slider */}
          <div className="space-y-4">
            <div className="flex justify-between text-xs text-muted-foreground px-1">
              <span>🌟 Lätt</span>
              <span>💀 Supersvårt</span>
            </div>
            
            <Slider
              value={[currentSliderValue]}
              onValueChange={handleSliderChange}
              min={0}
              max={3}
              step={1}
              className="w-full"
            />
            
            {/* Current level display */}
            <motion.div
              key={currentSliderValue}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className={`text-center p-3 rounded-xl ${
                isSuperHard 
                  ? "bg-destructive/10 border border-destructive/30" 
                  : "bg-accent/30 border border-accent/50"
              }`}
            >
              <span className="text-2xl">{currentLabel.emoji}</span>
              <p className="font-bold text-foreground">{currentLabel.text}</p>
              <p className="text-sm text-muted-foreground">{currentLabel.description}</p>
              <p className="text-xs text-muted-foreground mt-1">{currentLabel.wordLevel}</p>
            </motion.div>

            {/* Difficulty markers */}
            <div className="flex justify-between px-1">
              {[0, 1, 2, 3].map((val) => {
                const label = getLabel(val);
                return (
                  <button
                    key={val}
                    onClick={() => handleSliderChange([val])}
                    className={`text-lg transition-transform hover:scale-125 ${
                      currentSliderValue === val ? "scale-110" : "opacity-50"
                    }`}
                  >
                    {label.emoji}
                  </button>
                );
              })}
            </div>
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
