import { motion, AnimatePresence } from "framer-motion";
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
  
  const text = getText();

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="bg-warning/30 border border-warning/60 rounded-lg py-1.5 px-3 shadow-sm"
          initial={{ opacity: 0, scale: 0.8, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: -10 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
        >
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-warning-foreground">{text.title}</span>
            <Button
              onClick={onAccept}
              size="sm"
              className="h-6 px-3 text-[11px] rounded-full bg-gradient-to-r from-warning to-destructive hover:opacity-90 text-warning-foreground font-bold shadow-sm"
            >
              {text.button}
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default HintOffer;
