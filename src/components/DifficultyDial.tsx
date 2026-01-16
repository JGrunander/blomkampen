import { motion } from "framer-motion";
import { useState, useRef } from "react";

interface DifficultyDialProps {
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  label: string;
  icon: React.ReactNode;
  color: string;
}

const DifficultyDial = ({
  value,
  min,
  max,
  onChange,
  label,
  icon,
  color,
}: DifficultyDialProps) => {
  const dialRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Calculate rotation based on value (0-270 degrees range)
  const range = max - min;
  const rotation = ((value - min) / range) * 270 - 135;

  const handleInteraction = (clientX: number, clientY: number) => {
    if (!dialRef.current) return;

    const rect = dialRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    // Calculate angle from center
    const angle = Math.atan2(clientY - centerY, clientX - centerX);
    let degrees = (angle * 180) / Math.PI + 90; // Offset to start from top

    // Normalize to 0-360
    if (degrees < 0) degrees += 360;

    // Map angle to value (using 270 degrees of rotation, from -135 to 135)
    // Clamp between 45 and 315 degrees (our active range)
    if (degrees > 315) degrees = 315;
    if (degrees < 45) degrees = 45;

    const normalizedAngle = (degrees - 45) / 270;
    const newValue = Math.round(min + normalizedAngle * range);
    
    if (newValue !== value && newValue >= min && newValue <= max) {
      onChange(newValue);
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    handleInteraction(e.clientX, e.clientY);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      handleInteraction(e.clientX, e.clientY);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true);
    const touch = e.touches[0];
    handleInteraction(touch.clientX, touch.clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isDragging) {
      const touch = e.touches[0];
      handleInteraction(touch.clientX, touch.clientY);
    }
  };

  // Generate tick marks
  const ticks = [];
  for (let i = min; i <= max; i++) {
    const tickRotation = ((i - min) / range) * 270 - 135;
    ticks.push(
      <div
        key={i}
        className="absolute w-full h-full"
        style={{ transform: `rotate(${tickRotation}deg)` }}
      >
        <div
          className={`absolute top-1 left-1/2 -translate-x-1/2 w-1 h-2 rounded-full ${
            i === value ? color : "bg-muted-foreground/30"
          }`}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center gap-2 text-sm font-medium">
        {icon}
        <span>{label}</span>
      </div>
      
      <div
        ref={dialRef}
        className="relative w-24 h-24 cursor-grab active:cursor-grabbing select-none touch-none"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleMouseUp}
      >
        {/* Background circle with gradient */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-muted to-muted/50 shadow-inner border-4 border-muted-foreground/10" />
        
        {/* Tick marks */}
        <div className="absolute inset-2">
          {ticks}
        </div>

        {/* Rotating dial */}
        <motion.div
          className="absolute inset-3 rounded-full bg-gradient-to-br from-card to-background shadow-lg border-2 border-primary/20 flex items-center justify-center"
          style={{ rotate: rotation }}
          animate={{ rotate: rotation }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        >
          {/* Dial indicator */}
          <div
            className={`absolute top-2 left-1/2 -translate-x-1/2 w-2 h-4 rounded-full ${color} shadow-md`}
          />
          
          {/* Center cap */}
          <div className={`w-6 h-6 rounded-full ${color} shadow-md flex items-center justify-center`}>
            <div className="w-3 h-3 rounded-full bg-white/50" />
          </div>
        </motion.div>

        {/* Interactive overlay for better touch target */}
        <div className="absolute inset-0 rounded-full" />
      </div>

      {/* Value display */}
      <motion.div
        key={value}
        initial={{ scale: 1.2 }}
        animate={{ scale: 1 }}
        className={`text-2xl font-bold ${color.replace("bg-", "text-")}`}
      >
        {value}
      </motion.div>
    </div>
  );
};

export default DifficultyDial;
