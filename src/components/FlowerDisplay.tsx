import { motion, AnimatePresence } from "framer-motion";

interface FlowerDisplayProps {
  wrongGuesses: number;
  maxWrong: number;
  gameWon: boolean;
}

const FlowerDisplay = ({ wrongGuesses, maxWrong, gameWon }: FlowerDisplayProps) => {
  const petalsToShow = maxWrong - wrongGuesses;
  const petalColors = [
    "hsl(340, 70%, 75%)", // pink
    "hsl(45, 95%, 65%)",  // yellow
    "hsl(280, 60%, 75%)", // purple
    "hsl(160, 60%, 65%)", // mint
    "hsl(200, 80%, 70%)", // blue
    "hsl(10, 80%, 70%)",  // coral
  ];

  const petalPositions = [
    { rotate: 0, x: 0, y: -30 },
    { rotate: 60, x: 26, y: -15 },
    { rotate: 120, x: 26, y: 15 },
    { rotate: 180, x: 0, y: 30 },
    { rotate: 240, x: -26, y: 15 },
    { rotate: 300, x: -26, y: -15 },
  ];

  return (
    <div className="relative w-48 h-64 flex flex-col items-center justify-end">
      {/* Pot */}
      <div className="absolute bottom-0 w-20 h-16 bg-gradient-to-b from-destructive to-destructive/80 rounded-b-2xl rounded-t-lg shadow-soft" />
      <div className="absolute bottom-14 w-24 h-4 bg-destructive rounded-t-lg shadow-soft" />
      
      {/* Stem */}
      <motion.div 
        className="absolute bottom-16 w-3 rounded-full"
        style={{ backgroundColor: "hsl(140, 50%, 45%)" }}
        initial={{ height: 0 }}
        animate={{ height: petalsToShow > 0 ? 80 : 40 }}
        transition={{ duration: 0.5 }}
      />
      
      {/* Leaves */}
      {petalsToShow > 2 && (
        <>
          <motion.div
            className="absolute bottom-24 left-1/2 w-8 h-4 rounded-full origin-left"
            style={{ 
              backgroundColor: "hsl(140, 50%, 50%)",
              marginLeft: "6px",
            }}
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: -30 }}
            transition={{ delay: 0.2, type: "spring" }}
          />
          <motion.div
            className="absolute bottom-20 left-1/2 w-8 h-4 rounded-full origin-right"
            style={{ 
              backgroundColor: "hsl(140, 50%, 50%)",
              marginLeft: "-38px",
            }}
            initial={{ scale: 0, rotate: 30 }}
            animate={{ scale: 1, rotate: 30 }}
            transition={{ delay: 0.3, type: "spring" }}
          />
        </>
      )}
      
      {/* Flower head container */}
      <motion.div 
        className="absolute bottom-32 flex items-center justify-center"
        animate={gameWon ? { scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] } : {}}
        transition={{ duration: 0.5, repeat: gameWon ? Infinity : 0, repeatDelay: 1 }}
      >
        {/* Petals */}
        <AnimatePresence>
          {petalPositions.slice(0, petalsToShow).map((pos, index) => (
            <motion.div
              key={index}
              className="absolute w-10 h-10 rounded-full"
              style={{
                backgroundColor: petalColors[index],
                x: pos.x,
                y: pos.y,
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
            className="absolute w-10 h-10 rounded-full bg-primary flex items-center justify-center z-10"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", delay: 0.2 }}
          >
            <span className="text-xl">
              {gameWon ? "😊" : wrongGuesses > 3 ? "😟" : "🙂"}
            </span>
          </motion.div>
        )}
      </motion.div>
      
      {/* Sad face when lost */}
      {petalsToShow === 0 && (
        <motion.div
          className="absolute bottom-32 text-5xl"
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
