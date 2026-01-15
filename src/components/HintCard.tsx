import { motion } from "framer-motion";
import { Lightbulb } from "lucide-react";

interface HintCardProps {
  hint: string;
  category: string;
}

const HintCard = ({ hint, category }: HintCardProps) => {
  return (
    <motion.div
      className="bg-info/20 border-2 border-info rounded-2xl p-3 sm:p-4 max-w-md mx-4"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.3 }}
    >
      <div className="flex items-center gap-2 mb-2">
        <motion.div
          animate={{ rotate: [0, 15, -15, 0] }}
          transition={{ duration: 1, repeat: Infinity, repeatDelay: 3 }}
        >
          <Lightbulb className="w-5 h-5 text-info-foreground" />
        </motion.div>
        <span className="text-sm font-semibold text-info-foreground">{category}</span>
      </div>
      <p className="text-foreground font-medium text-sm sm:text-base">{hint}</p>
    </motion.div>
  );
};

export default HintCard;
