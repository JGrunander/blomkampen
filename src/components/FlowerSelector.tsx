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
      className="flex flex-col items-center gap-0.5 bg-muted/40 rounded-2xl p-1.5 sm:p-2 border-2 border-accent/30 pointer-events-auto shadow-sm"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <Button
        variant="ghost"
        size="icon"
        onClick={goToPrev}
        className="h-7 w-7 sm:h-8 sm:w-8 rounded-full hover:bg-accent/30 transition-colors"
      >
        <ChevronUp className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground" />
      </Button>
      
      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-accent/20 flex items-center justify-center">
        <span className="text-2xl sm:text-3xl">{currentFlower.emoji}</span>
      </div>
      
      <Button
        variant="ghost"
        size="icon"
        onClick={goToNext}
        className="h-7 w-7 sm:h-8 sm:w-8 rounded-full hover:bg-accent/30 transition-colors"
      >
        <ChevronDown className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground" />
      </Button>
    </motion.div>
  );
};

export default FlowerSelector;
