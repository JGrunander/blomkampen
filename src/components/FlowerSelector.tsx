import { motion } from "framer-motion";
import { Flower2 } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./ui/popover";
import { Button } from "./ui/button";
import { Slider } from "./ui/slider";
import { Label } from "./ui/label";

export type FlowerType = "classic" | "sunflower" | "tulip" | "rose" | "daisy";

interface FlowerSelectorProps {
  flowerType: FlowerType;
  onFlowerTypeChange: (type: FlowerType) => void;
  flowerSize: number;
  onFlowerSizeChange: (size: number) => void;
}

const flowerOptions: { type: FlowerType; emoji: string; name: string }[] = [
  { type: "classic", emoji: "🌸", name: "Klassisk" },
  { type: "sunflower", emoji: "🌻", name: "Solros" },
  { type: "tulip", emoji: "🌷", name: "Tulpan" },
  { type: "rose", emoji: "🌹", name: "Ros" },
  { type: "daisy", emoji: "🌼", name: "Tusensköna" },
];

const FlowerSelector = ({
  flowerType,
  onFlowerTypeChange,
  flowerSize,
  onFlowerSizeChange,
}: FlowerSelectorProps) => {
  const currentFlower = flowerOptions.find(f => f.type === flowerType) || flowerOptions[0];

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="rounded-xl border-2 border-accent/50 hover:border-accent hover:bg-accent/10 btn-bounce"
        >
          <Flower2 className="w-4 h-4 mr-2" />
          {currentFlower.emoji} Blomma
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-56 p-4 rounded-2xl z-[100] bg-background border shadow-lg" align="center" sideOffset={8}>
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <h3 className="font-bold text-lg text-foreground flex items-center gap-2">
            <Flower2 className="w-5 h-5 text-accent" />
            Välj blomma
          </h3>

          <div className="grid grid-cols-1 gap-2">
            {flowerOptions.map((flower) => (
              <Button
                key={flower.type}
                size="sm"
                variant={flowerType === flower.type ? "default" : "outline"}
                onClick={() => onFlowerTypeChange(flower.type)}
                className="w-full rounded-xl justify-start text-left"
              >
                <span className="text-xl mr-2">{flower.emoji}</span>
                {flower.name}
              </Button>
            ))}
          </div>

          {/* Flower Size */}
          <div className="space-y-2 pt-2 border-t border-border">
            <Label className="flex items-center gap-2 text-sm font-medium">
              📏 Storlek
            </Label>
            <div className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground">Liten</span>
              <Slider
                value={[flowerSize]}
                onValueChange={(value) => onFlowerSizeChange(value[0])}
                min={0.6}
                max={1.4}
                step={0.1}
                className="flex-1"
              />
              <span className="text-xs text-muted-foreground">Stor</span>
            </div>
            <p className="text-xs text-muted-foreground text-center">
              {Math.round(flowerSize * 100)}%
            </p>
          </div>
        </motion.div>
      </PopoverContent>
    </Popover>
  );
};

export default FlowerSelector;
