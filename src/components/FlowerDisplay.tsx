import { motion, AnimatePresence } from "framer-motion";

export type FlowerType = "classic" | "sunflower" | "tulip" | "rose" | "daisy";

const flowerTypes: FlowerType[] = ["classic", "sunflower", "tulip", "rose", "daisy"];

interface FlowerDisplayProps {
  wrongGuesses: number;
  maxWrong: number;
  gameWon: boolean;
  scale?: number;
  flowerType?: FlowerType;
  onFlowerTypeChange?: (type: FlowerType) => void;
}

const getFlowerColors = (type: FlowerType, count: number): string[] => {
  const colorSchemes: Record<FlowerType, string[]> = {
    classic: [
      "hsl(340, 70%, 75%)", "hsl(45, 95%, 65%)", "hsl(280, 60%, 75%)",
      "hsl(160, 60%, 65%)", "hsl(200, 80%, 70%)", "hsl(10, 80%, 70%)",
      "hsl(60, 80%, 65%)", "hsl(320, 70%, 70%)", "hsl(180, 60%, 60%)", "hsl(30, 90%, 65%)",
    ],
    sunflower: [
      "hsl(45, 100%, 50%)", "hsl(40, 100%, 55%)", "hsl(50, 100%, 50%)",
      "hsl(35, 100%, 55%)", "hsl(55, 100%, 50%)", "hsl(42, 100%, 52%)",
      "hsl(48, 100%, 48%)", "hsl(38, 100%, 53%)", "hsl(52, 100%, 51%)", "hsl(44, 100%, 54%)",
    ],
    tulip: [
      "hsl(350, 80%, 60%)", "hsl(340, 75%, 65%)", "hsl(355, 85%, 55%)",
      "hsl(345, 80%, 62%)", "hsl(335, 75%, 58%)", "hsl(360, 80%, 60%)",
      "hsl(348, 78%, 63%)", "hsl(342, 82%, 57%)", "hsl(352, 76%, 61%)", "hsl(338, 79%, 59%)",
    ],
    rose: [
      "hsl(350, 90%, 65%)", "hsl(345, 85%, 60%)", "hsl(355, 88%, 62%)",
      "hsl(340, 87%, 58%)", "hsl(348, 92%, 63%)", "hsl(352, 86%, 61%)",
      "hsl(342, 89%, 59%)", "hsl(356, 91%, 64%)", "hsl(346, 84%, 57%)", "hsl(354, 88%, 66%)",
    ],
    daisy: [
      "hsl(0, 0%, 100%)", "hsl(60, 10%, 98%)", "hsl(0, 0%, 97%)",
      "hsl(55, 15%, 96%)", "hsl(0, 0%, 99%)", "hsl(50, 12%, 97%)",
      "hsl(0, 0%, 96%)", "hsl(45, 8%, 98%)", "hsl(0, 0%, 98%)", "hsl(60, 5%, 97%)",
    ],
  };
  return colorSchemes[type].slice(0, count);
};

const getCenterColor = (type: FlowerType): string => {
  const centers: Record<FlowerType, string> = {
    classic: "hsl(var(--primary))",
    sunflower: "hsl(30, 60%, 30%)",
    tulip: "hsl(60, 80%, 60%)",
    rose: "hsl(350, 100%, 40%)",
    daisy: "hsl(50, 100%, 50%)",
  };
  return centers[type];
};

const FlowerDisplay = ({ wrongGuesses, maxWrong, gameWon, scale = 1, flowerType = "classic", onFlowerTypeChange }: FlowerDisplayProps) => {
  const petalsToShow = maxWrong - wrongGuesses;
  
  const petalColors = getFlowerColors(flowerType, maxWrong);

  // Generate petal positions dynamically
  const generatePetalPositions = (count: number) => {
    const positions = [];
    for (let i = 0; i < count; i++) {
      const angle = (360 / count) * i - 90; // Start from top
      const radians = (angle * Math.PI) / 180;
      const radius = 30;
      positions.push({
        rotate: angle + 90,
        x: Math.cos(radians) * radius,
        y: Math.sin(radians) * radius,
      });
    }
    return positions;
  };

  const petalPositions = generatePetalPositions(maxWrong);

  const handleFlowerClick = () => {
    if (onFlowerTypeChange) {
      const currentIndex = flowerTypes.indexOf(flowerType);
      const nextIndex = (currentIndex + 1) % flowerTypes.length;
      onFlowerTypeChange(flowerTypes[nextIndex]);
    }
  };

  return (
    <div 
      className="relative flex flex-col items-center justify-end cursor-pointer"
      style={{ 
        width: `${192 * scale}px`, 
        height: `${256 * scale}px` 
      }}
      onClick={handleFlowerClick}
    >
      {/* Pot */}
      <div 
        className="absolute bottom-0 bg-gradient-to-b from-destructive to-destructive/80 rounded-b-2xl rounded-t-lg shadow-soft" 
        style={{ width: `${80 * scale}px`, height: `${64 * scale}px` }}
      />
      <div 
        className="absolute bg-destructive rounded-t-lg shadow-soft" 
        style={{ bottom: `${56 * scale}px`, width: `${96 * scale}px`, height: `${16 * scale}px` }}
      />
      
      {/* Stem */}
      <motion.div 
        className="absolute rounded-full"
        style={{ 
          backgroundColor: "hsl(140, 50%, 45%)",
          bottom: `${64 * scale}px`,
          width: `${12 * scale}px`,
        }}
        initial={{ height: 0 }}
        animate={{ height: petalsToShow > 0 ? 80 * scale : 40 * scale }}
        transition={{ duration: 0.5 }}
      />
      
      {/* Leaves */}
      {petalsToShow > 2 && (
        <>
          <motion.div
            className="absolute left-1/2 rounded-full origin-left"
            style={{ 
              backgroundColor: "hsl(140, 50%, 50%)",
              marginLeft: `${6 * scale}px`,
              bottom: `${96 * scale}px`,
              width: `${32 * scale}px`,
              height: `${16 * scale}px`,
            }}
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: -30 }}
            transition={{ delay: 0.2, type: "spring" }}
          />
          <motion.div
            className="absolute left-1/2 rounded-full origin-right"
            style={{ 
              backgroundColor: "hsl(140, 50%, 50%)",
              marginLeft: `${-38 * scale}px`,
              bottom: `${80 * scale}px`,
              width: `${32 * scale}px`,
              height: `${16 * scale}px`,
            }}
            initial={{ scale: 0, rotate: 30 }}
            animate={{ scale: 1, rotate: 30 }}
            transition={{ delay: 0.3, type: "spring" }}
          />
        </>
      )}
      
      {/* Flower head container */}
      <motion.div 
        className="absolute flex items-center justify-center"
        style={{ bottom: `${128 * scale}px` }}
        animate={gameWon ? { scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] } : {}}
        transition={{ duration: 0.5, repeat: gameWon ? Infinity : 0, repeatDelay: 1 }}
      >
        {/* Petals */}
        <AnimatePresence>
          {petalPositions.slice(0, petalsToShow).map((pos, index) => (
            <motion.div
              key={index}
              className="absolute rounded-full"
              style={{
                backgroundColor: petalColors[index],
                x: pos.x * scale,
                y: pos.y * scale,
                width: `${40 * scale}px`,
                height: `${40 * scale}px`,
              }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0, transition: { duration: 0.3 } }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
            />
          ))}
        </AnimatePresence>
        
        {/* Center of flower */}
        {petalsToShow > 0 && (
          <motion.div
            className="absolute rounded-full flex items-center justify-center z-10"
            style={{ 
              width: `${40 * scale}px`, 
              height: `${40 * scale}px`,
              backgroundColor: getCenterColor(flowerType),
            }}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", delay: 0.2 }}
          >
            <span style={{ fontSize: `${20 * scale}px` }}>
              {gameWon ? "😊" : wrongGuesses > Math.floor(maxWrong / 2) ? "😟" : "🙂"}
            </span>
          </motion.div>
        )}
      </motion.div>
      
      {/* Sad face when lost */}
      {petalsToShow === 0 && (
        <motion.div
          className="absolute"
          style={{ bottom: `${128 * scale}px`, fontSize: `${50 * scale}px` }}
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring" }}
        >
          😢
        </motion.div>
      )}
    </div>
  );
};

export default FlowerDisplay;
