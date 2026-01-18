import { motion } from "framer-motion";
import { Skull } from "lucide-react";
import { Button } from "./ui/button";

interface SuperHardButtonProps {
  isActive: boolean;
  onActivate: () => void;
  disabled?: boolean;
}

const SuperHardButton = ({
  isActive,
  onActivate,
  disabled = false,
}: SuperHardButtonProps) => {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      <Button
        variant={isActive ? "default" : "outline"}
        size="sm"
        onClick={onActivate}
        disabled={disabled}
        className={`rounded-xl border-2 btn-bounce ${
          isActive 
            ? "bg-destructive hover:bg-destructive/90 border-destructive text-destructive-foreground" 
            : "border-destructive/50 hover:border-destructive hover:bg-destructive/10"
        }`}
      >
        <Skull className="w-4 h-4 mr-2" />
        💀 Super svårt
      </Button>
    </motion.div>
  );
};

export default SuperHardButton;
