import { motion } from "framer-motion";
import { Flower2 } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./ui/popover";
import { Button } from "./ui/button";

export type FlowerType = "classic" | "sunflower" | "tulip" | "rose" | "daisy";

interface FlowerSelectorProps {
  flowerType: FlowerType;
  onFlowerTypeChange: (type: FlowerType) => void;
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
}: FlowerSelectorProps) => {
  const currentFlower = flowerOptions.find(f => f.type === flowerType) || flowerOptions[0];

  return (
    <div className="relative z-50 pointer-events-auto">
      <Popover modal={true}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="relative z-50 pointer-events-auto rounded-xl border-2 border-accent/50 hover:border-accent hover:bg-accent/10 btn-bounce text-[10px] sm:text-sm h-7 sm:h-9 px-2 sm:px-3"
          >
            <Flower2 className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
            {currentFlower.emoji} Blomma
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-56 p-4 rounded-2xl z-[9999] bg-background border shadow-lg"
          align="center"
          side="bottom"
          sideOffset={8}
        >
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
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
          </motion.div>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default FlowerSelector;
