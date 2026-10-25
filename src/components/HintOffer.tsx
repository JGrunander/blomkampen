import {gameText} from '@/content/gameLocale';
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "./ui/button";

interface HintOfferProps {
  show: boolean;
  type: "showHint" | "easyHint" | "revealLetter";
  language: import('@/content/validation').ContentLanguage;
  onAccept: () => void;
}

const HintOffer = ({ show, type, language, onAccept }: HintOfferProps) => {
  const getText = () => {
    if(language!=='sv'&&language!=='en'&&language!=='sr')return {title:gameText(language,'','Help?',''),button:gameText(language,'',type==='showHint'?'Show hint':type==='easyHint'?'Easier hint':'Reveal a letter?','')};
    if (type === "showHint") {
      if (language === "sv") return { title: "Hjälp?", button: "Visa\nledtråd" };
      if (language === "en") return { title: "Help?", button: "Show\nhint" };
      return { title: "Помоћ?", button: "Наго-\nвештај" };
    } else if (type === "easyHint") {
      if (language === "sv") return { title: "Hjälp?", button: "Enklare\nledtråd" };
      if (language === "en") return { title: "Help?", button: "Easier\nhint" };
      return { title: "Помоћ?", button: "Лакши\nнаговештај" };
    } else {
      if (language === "sv") return { title: "Hjälp?", button: "Visa en\nbokstav?" };
      if (language === "en") return { title: "Help?", button: "Reveal a\nletter?" };
      return { title: "Помоћ?", button: "Открij\nслово?" };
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
          <Button
            onClick={onAccept}
            size="sm"
            className="h-auto py-1 px-2.5 text-[9px] leading-tight rounded-full bg-gradient-to-r from-warning to-destructive hover:opacity-90 text-warning-foreground font-bold shadow-sm whitespace-pre-line text-center max-w-[4.5rem]"
          >
            {text.button}
          </Button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default HintOffer;

