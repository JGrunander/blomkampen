import { motion, AnimatePresence } from "framer-motion";
import { Lightbulb, Eye, Sparkles } from "lucide-react";
import { Button } from "./ui/button";

interface HintOfferProps {
  show: boolean;
  type: "showHint" | "easyHint" | "revealLetter";
  language: "sv" | "en" | "sr";
  onAccept: () => void;
}

const HintOffer = ({ show, type, language, onAccept }: HintOfferProps) => {
  const getText = () => {
    if (type === "showHint") {
      if (language === "sv") return { title: "Hjälp?", button: "Visa ledtråd" };
      if (language === "en") return { title: "Help?", button: "Show hint" };
      return { title: "Помоћ?", button: "Наговештај" };
    } else if (type === "easyHint") {
      if (language === "sv") return { title: "Hjälp?", button: "Enklare ledtråd" };
      if (language === "en") return { title: "Help?", button: "Easier hint" };
      return { title: "Помоћ?", button: "Лакши наговештај" };
    } else {
      if (language === "sv") return { title: "Hjälp?", button: "Visa en bokstav" };
      if (language === "en") return { title: "Help?", button: "Reveal a letter" };
      return { title: "Помоћ?", button: "Открij слово" };
    }
  };

  const getIcon = () => {
    if (type === "showHint") return <Eye className="w-4 h-4 text-warning-foreground" />;
    if (type === "easyHint") return <Lightbulb className="w-4 h-4 text-warning-foreground" />;
    return <Sparkles className="w-4 h-4 text-warning-foreground" />;
  };

  const text = getText();

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="bg-warning/20 border-2 border-warning/50 rounded-xl py-1.5 sm:py-2 px-3 sm:px-4 shadow-sm"
          initial={{ opacity: 0, scale: 0.8, x: -20 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          exit={{ opacity: 0, scale: 0.8, x: -20 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
        >
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-warning to-destructive flex items-center justify-center flex-shrink-0 shadow-sm">
              {getIcon()}
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] sm:text-xs font-bold text-warning-foreground">{text.title}</span>
              <Button
                onClick={onAccept}
                size="sm"
                className="h-6 sm:h-7 px-2 sm:px-3 text-[10px] sm:text-xs rounded-full bg-gradient-to-r from-warning to-destructive hover:opacity-90 text-warning-foreground font-bold shadow-sm"
              >
                {text.button}
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default HintOffer;
