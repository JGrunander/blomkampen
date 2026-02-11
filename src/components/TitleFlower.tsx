import { motion } from "framer-motion";

interface TitleFlowerProps {
  colors: string[];
}

const TitleFlower = ({ colors }: TitleFlowerProps) => {
  const petalCount = Math.min(colors.length, 6);
  const size = 58;
  const center = size / 2;
  const petalR = 9;
  const dist = 12;

  return (
    <motion.svg
      viewBox={`0 0 ${size} ${size}`}
      className="inline-block w-10 h-10 sm:w-12 sm:h-12 md:w-[58px] md:h-[58px]"
      animate={{ rotate: [0, 10, -10, 0] }}
      transition={{ duration: 4, repeat: Infinity, repeatDelay: 2 }}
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
