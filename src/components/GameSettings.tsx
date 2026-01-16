import { motion } from "framer-motion";
import { Settings, Flower2, AlertCircle } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./ui/popover";
import { Button } from "./ui/button";
import DifficultyDial from "./DifficultyDial";

interface GameSettingsProps {
  flowerSize: number;
  maxWrongGuesses: number;
  onFlowerSizeChange: (size: number) => void;
  onMaxWrongGuessesChange: (max: number) => void;
  disabled?: boolean;
}

const GameSettings = ({
  flowerSize,
  maxWrongGuesses,
  onFlowerSizeChange,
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
      <PopoverContent className="w-80 p-4 rounded-2xl" align="center">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <h3 className="font-bold text-lg text-foreground flex items-center gap-2 justify-center">
            <Settings className="w-5 h-5 text-primary" />
            Snurra hjulen!
          </h3>

          <div className="flex gap-6 justify-center pt-2">
            {/* Flower Size Dial */}
            <DifficultyDial
              value={Math.round(flowerSize * 10)}
              min={6}
              max={14}
              onChange={(v) => onFlowerSizeChange(v / 10)}
              label="Blomstorlek"
              icon={<Flower2 className="w-4 h-4 text-accent" />}
              color="bg-accent"
            />

            {/* Max Wrong Guesses Dial */}
            <DifficultyDial
              value={maxWrongGuesses}
              min={3}
              max={10}
              onChange={onMaxWrongGuessesChange}
              label="Kronblad"
              icon={<AlertCircle className="w-4 h-4 text-primary" />}
              color="bg-primary"
            />
          </div>

          <p className="text-xs text-muted-foreground italic text-center pt-2">
            🎯 Dra runt hjulen för att ändra!
          </p>
        </motion.div>
      </PopoverContent>
    </Popover>
  );
};

export default GameSettings;
