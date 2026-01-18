import { motion } from "framer-motion";
import { Settings, AlertCircle } from "lucide-react";
import { Slider } from "./ui/slider";
import { Label } from "./ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./ui/popover";
import { Button } from "./ui/button";

interface GameSettingsProps {
  maxWrongGuesses: number;
  onMaxWrongGuessesChange: (max: number) => void;
  disabled?: boolean;
}

const GameSettings = ({
  maxWrongGuesses,
  onMaxWrongGuessesChange,
  disabled = false,
}: GameSettingsProps) => {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="rounded-xl border-2 border-secondary/50 hover:border-secondary hover:bg-secondary/10 btn-bounce"
          disabled={disabled}
        >
          <Settings className="w-4 h-4 mr-2" />
          Ändra spelet
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-4 rounded-2xl" align="center">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <h3 className="font-bold text-lg text-foreground flex items-center gap-2">
            <Settings className="w-5 h-5 text-primary" />
            Spelinställningar
          </h3>

          {/* Max Wrong Guesses */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2 text-sm font-medium">
              <AlertCircle className="w-4 h-4 text-destructive" />
              Antal felgissningar
            </Label>
            <div className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground">3</span>
              <Slider
                value={[maxWrongGuesses]}
                onValueChange={(value) => onMaxWrongGuessesChange(value[0])}
                min={3}
                max={10}
                step={1}
                className="flex-1"
              />
              <span className="text-xs text-muted-foreground">10</span>
            </div>
            <p className="text-xs text-muted-foreground text-center">
              {maxWrongGuesses} kronblad
            </p>
          </div>

          <p className="text-xs text-muted-foreground italic text-center pt-2">
            💡 Dra i reglaget för att ändra!
          </p>
        </motion.div>
      </PopoverContent>
    </Popover>
  );
};

export default GameSettings;
