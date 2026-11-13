import { useSystemReducedMotion } from '@/hooks/useSystemReducedMotion';
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

interface ConfettiPiece {
  id: number;
  x: number;
  color: string;
  delay: number;
  rotation: number;
}

const colors = [
    "hsl(340, 70%, 75%)", // pink
    "hsl(45, 95%, 65%)",  // yellow
    "hsl(280, 60%, 75%)", // purple
    "hsl(160, 60%, 65%)", // mint
    "hsl(200, 80%, 70%)", // blue
    "hsl(10, 80%, 70%)",  // coral
  ];

const Confetti = () => {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);
  const reduceMotion = useSystemReducedMotion();

  useEffect(() => {
    if (reduceMotion) {
      setPieces([]);
      return;
    }
    const newPieces: ConfettiPiece[] = [];
    for (let i = 0; i < 50; i++) {
      newPieces.push({
        id: i,
        x: Math.random() * 100,
        color: colors[Math.floor(Math.random() * colors.length)],
        delay: Math.random() * 0.5,
        rotation: Math.random() * 360,
      });
    }
    setPieces(newPieces);
  }, [reduceMotion]);

  if (reduceMotion) return null;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
      {pieces.map((piece) => (
        <motion.div
          key={piece.id}
          className="absolute w-3 h-3 rounded-sm"
          style={{
            left: `${piece.x}%`,
            backgroundColor: piece.color,
            top: -20,
          }}
          initial={{ 
            y: -20, 
            rotate: piece.rotation,
            opacity: 1,
          }}
          animate={{ 
            y: window.innerHeight + 20,
            rotate: piece.rotation + 720,
            opacity: [1, 1, 0],
          }}
          transition={{ 
            duration: 3,
            delay: piece.delay,
            ease: "easeIn",
          }}
        />
      ))}
    </div>
  );
};

export default Confetti;
