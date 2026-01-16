import { motion, AnimatePresence } from "framer-motion";

interface FlowerDisplayProps {
  wrongGuesses: number;
  maxWrong: number;
  gameWon: boolean;
  scale?: number;
}

const FlowerDisplay = ({ wrongGuesses, maxWrong, gameWon, scale = 1 }: FlowerDisplayProps) => {
  const petalsToShow = maxWrong - wrongGuesses;
  
  // Generate colors dynamically based on maxWrong
  const generatePetalColors = (count: number) => {
    const baseColors = [
      "hsl(340, 70%, 75%)", // pink
      "hsl(45, 95%, 65%)",  // yellow
      "hsl(280, 60%, 75%)", // purple
      "hsl(160, 60%, 65%)", // mint
      "hsl(200, 80%, 70%)", // blue
      "hsl(10, 80%, 70%)",  // coral
      "hsl(60, 80%, 65%)",  // lime
      "hsl(320, 70%, 70%)", // magenta
      "hsl(180, 60%, 60%)", // teal
      "hsl(30, 90%, 65%)",  // orange
    ];
    return baseColors.slice(0, count);
  };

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

  const petalColors = generatePetalColors(maxWrong);
  const petalPositions = generatePetalPositions(maxWrong);

  return (
    <div 
      className="relative flex flex-col items-center justify-end"
      style={{ 
        width: `${192 * scale}px`, 
        height: `${256 * scale}px` 
      }}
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
            className="absolute rounded-full bg-primary flex items-center justify-center z-10"
            style={{ 
              width: `${40 * scale}px`, 
              height: `${40 * scale}px` 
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
