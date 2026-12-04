import { useSystemReducedMotion } from '@/hooks/useSystemReducedMotion';
import { motion } from "framer-motion";

interface TitleFlowerProps {
  colors: string[];
}

const TitleFlower = ({ colors }: TitleFlowerProps) => {
  const reduceMotion = useSystemReducedMotion();
  const petalCount = Math.min(colors.length, 6);
  const size = 58;
  const center = size / 2;
  const petalR = 9;
  const dist = 12;

  return (
    <motion.svg
      viewBox={`0 0 ${size} ${size}`}
      className="inline-block w-14 h-14 sm:w-[72px] sm:h-[72px] md:w-[88px] md:h-[88px]"
      animate={{ rotate: reduceMotion ? 0 : [0, 10, -10, 0] }}
      transition={{ duration: reduceMotion ? 0 : 4, repeat: reduceMotion ? 0 : Infinity, repeatDelay: 2 }}
    >
      {Array.from({ length: petalCount }).map((_, i) => {
        const angle = (360 / petalCount) * i - 90;
        const rad = (angle * Math.PI) / 180;
        const cx = center + Math.cos(rad) * dist;
        const cy = center + Math.sin(rad) * dist;
        return (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={petalR}
            fill={colors[i] || colors[0]}
            opacity={0.9}
          />
        );
      })}
      <circle cx={center} cy={center} r={7} fill="hsl(45, 90%, 55%)" />
    </motion.svg>
  );
};

export default TitleFlower;
