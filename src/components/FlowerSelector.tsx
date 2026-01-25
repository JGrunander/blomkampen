import { motion } from "framer-motion";
import { ChevronUp, ChevronDown } from "lucide-react";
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
  const currentIndex = flowerOptions.findIndex(f => f.type === flowerType);
  const currentFlower = flowerOptions[currentIndex] || flowerOptions[0];

  const goToPrev = () => {
    const newIndex = currentIndex <= 0 ? flowerOptions.length - 1 : currentIndex - 1;
    onFlowerTypeChange(flowerOptions[newIndex].type);
  };

  const goToNext = () => {
    const newIndex = currentIndex >= flowerOptions.length - 1 ? 0 : currentIndex + 1;
    onFlowerTypeChange(flowerOptions[newIndex].type);
  };

  return (
    <motion.div 
      className="flex flex-col items-center gap-0 bg-muted/30 rounded-lg p-0.5 border border-accent/20 pointer-events-auto shadow-sm -ml-1 sm:-ml-2"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <Button
        variant="ghost"
        size="icon"
        onClick={goToPrev}
        className="h-5 w-5 sm:h-6 sm:w-6 rounded-full hover:bg-accent/30 transition-colors"
      >
        <ChevronUp className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-muted-foreground" />
      </Button>
      
      <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-accent/15 flex items-center justify-center">
        <span className="text-sm sm:text-base">{currentFlower.emoji}</span>
      </div>
      
      <Button
        variant="ghost"
        size="icon"
        onClick={goToNext}
        className="h-5 w-5 sm:h-6 sm:w-6 rounded-full hover:bg-accent/30 transition-colors"
      >
        <ChevronDown className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-muted-foreground" />
      </Button>
    </motion.div>
  );
};

export default FlowerSelector;
