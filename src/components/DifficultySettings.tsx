import { motion } from "framer-motion";
import { Sparkles, Skull } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./ui/popover";
import { Button } from "./ui/button";
import { Difficulty } from "@/data/swedishWords";

interface DifficultySettingsProps {
  difficulty: Difficulty;
  maxWrongGuesses: number;
  onDifficultyChange: (difficulty: Difficulty) => void;
  onMaxWrongGuessesChange: (max: number) => void;
  onSuperHardToggle: () => void;
  isSuperHard: boolean;
}

const difficultyLevels = [
  { guesses: 1, label: "💀 Supersvårt", description: "En chans – svåra ord", isSuperHard: true },
  { guesses: 3, label: "🔥 Svårt", description: "3 chanser", isSuperHard: false },
  { guesses: 6, label: "⭐ Normal", description: "6 chanser", isSuperHard: false },
  { guesses: 10, label: "🌟 Lätt", description: "10 chanser", isSuperHard: false },
];

const DifficultySettings = ({
  difficulty,
  maxWrongGuesses,
  onDifficultyChange,
  onMaxWrongGuessesChange,
  onSuperHardToggle,
  isSuperHard,
}: DifficultySettingsProps) => {
  const getCurrentLabel = () => {
    if (isSuperHard) return "💀 Supersvårt";
    const level = difficultyLevels.find(l => l.guesses === maxWrongGuesses && !l.isSuperHard);
    return level?.label || `${maxWrongGuesses} chanser`;
  };

  const handleLevelSelect = (level: typeof difficultyLevels[0]) => {
    if (level.isSuperHard) {
      if (!isSuperHard) {
        onSuperHardToggle();
      }
    } else {
      if (isSuperHard) {
        onSuperHardToggle();
      }
      onMaxWrongGuessesChange(level.guesses);
    }
  };

  const isLevelActive = (level: typeof difficultyLevels[0]) => {
    if (level.isSuperHard) return isSuperHard;
    return !isSuperHard && maxWrongGuesses === level.guesses;
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={`rounded-xl border-2 btn-bounce ${
            isSuperHard
              ? "border-destructive/50 hover:border-destructive hover:bg-destructive/10"
              : "border-warning/50 hover:border-warning hover:bg-warning/10"
          }`}
        >
          {isSuperHard ? <Skull className="w-4 h-4 mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
          {getCurrentLabel()}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-4 rounded-2xl" align="center">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <h3 className="font-bold text-lg text-foreground flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-warning" />
            Svårighetsgrad
          </h3>

          <div className="flex flex-col gap-2">
            {difficultyLevels.map((level) => (
              <div key={level.guesses}>
                <Button
                  size="sm"
                  variant={isLevelActive(level) ? "default" : "outline"}
                  onClick={() => handleLevelSelect(level)}
                  className={`w-full rounded-xl justify-start ${
                    level.isSuperHard && isLevelActive(level)
                      ? "bg-destructive hover:bg-destructive/90"
                      : ""
                  }`}
                >
                  {level.label}
                </Button>
                <p className="text-xs text-muted-foreground pl-2 mt-0.5">
                  {level.description}
                </p>
              </div>
            ))}
          </div>

          {/* Word difficulty section */}
          <div className="pt-3 border-t border-border space-y-2">
            <p className="text-sm font-medium text-foreground">Ordsvårighet</p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant={difficulty === "easy" ? "default" : "outline"}
                onClick={() => onDifficultyChange("easy")}
                className="flex-1 rounded-xl"
                disabled={isSuperHard}
              >
                🌟 Enkla
              </Button>
              <Button
                size="sm"
                variant={difficulty === "hard" ? "default" : "outline"}
                onClick={() => onDifficultyChange("hard")}
                className="flex-1 rounded-xl"
              >
                🔥 Svåra
              </Button>
            </div>
            {isSuperHard && (
              <p className="text-xs text-muted-foreground italic">
                Supersvårt använder alltid svåra ord
              </p>
            )}
          </div>
        </motion.div>
      </PopoverContent>
    </Popover>
  );
};

export default DifficultySettings;
