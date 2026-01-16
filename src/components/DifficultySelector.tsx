import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./ui/popover";
import { Button } from "./ui/button";
import { Difficulty } from "@/data/swedishWords";

interface DifficultySelectorProps {
  difficulty: Difficulty;
  onDifficultyChange: (difficulty: Difficulty) => void;
  disabled?: boolean;
}

const DifficultySelector = ({
  difficulty,
  onDifficultyChange,
  disabled = false,
}: DifficultySelectorProps) => {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="rounded-xl border-2 border-warning/50 hover:border-warning hover:bg-warning/10 btn-bounce"
          disabled={disabled}
        >
          <Sparkles className="w-4 h-4 mr-2" />
          {difficulty === "easy" ? "🌟 Enkelt" : "🔥 Svårt"}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-4 rounded-2xl" align="center">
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
            <Button
              size="sm"
              variant={difficulty === "easy" ? "default" : "outline"}
              onClick={() => onDifficultyChange("easy")}
              className="w-full rounded-xl justify-start"
            >
              🌟 Enkla ord
            </Button>
            <p className="text-xs text-muted-foreground pl-2 -mt-1">
              Lättare ord med tydliga ledtrådar
            </p>
            
            <Button
              size="sm"
              variant={difficulty === "hard" ? "default" : "outline"}
              onClick={() => onDifficultyChange("hard")}
              className="w-full rounded-xl justify-start mt-2"
            >
              🔥 Svåra ord
            </Button>
            <p className="text-xs text-muted-foreground pl-2 -mt-1">
              Svårare ord med klurigare ledtrådar
            </p>
          </div>
        </motion.div>
      </PopoverContent>
    </Popover>
  );
};

export default DifficultySelector;
