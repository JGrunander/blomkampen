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
      className="flex flex-col items-center gap-1 bg-muted/50 rounded-xl p-1.5 border border-accent/30 pointer-events-auto"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <Button
        variant="ghost"
        size="icon"
        onClick={goToPrev}
        className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg hover:bg-accent/20"
      >
        <ChevronUp className="w-4 h-4 sm:w-5 sm:h-5" />
      </Button>
      
      <div className="flex flex-col items-center justify-center py-1">
        <span className="text-2xl sm:text-3xl">{currentFlower.emoji}</span>
      </div>
      
      <Button
        variant="ghost"
        size="icon"
        onClick={goToNext}
        className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg hover:bg-accent/20"
      >
        <ChevronDown className="w-4 h-4 sm:w-5 sm:h-5" />
      </Button>
    </motion.div>
  );
};

export default FlowerSelector;
