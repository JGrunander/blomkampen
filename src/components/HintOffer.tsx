import { motion, AnimatePresence } from "framer-motion";
import { Lightbulb, Eye } from "lucide-react";
import { Button } from "./ui/button";

interface HintOfferProps {
  show: boolean;
  type: "showHint" | "easyHint";
  language: "sv" | "en" | "sr";
  onAccept: () => void;
  onDecline: () => void;
}

const HintOffer = ({ show, type, language, onAccept, onDecline }: HintOfferProps) => {
  const getText = () => {
    if (type === "showHint") {
      if (language === "sv") return { title: "Behöver du hjälp?", button: "Visa ledtråd", decline: "Nej tack" };
      if (language === "en") return { title: "Need help?", button: "Show hint", decline: "No thanks" };
      return { title: "Треба ти помоћ?", button: "Прикажи наговештај", decline: "Не хвала" };
    } else {
      if (language === "sv") return { title: "Vill du ha en tydligare ledtråd?", button: "Visa direkt ledtråd", decline: "Nej tack" };
      if (language === "en") return { title: "Want a clearer hint?", button: "Show direct hint", decline: "No thanks" };
      return { title: "Желиш јаснији наговештај?", button: "Прикажи директан наговештај", decline: "Не хвала" };
    }
  };

  const text = getText();

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-card rounded-2xl p-6 shadow-2xl border-2 border-warning max-w-sm mx-4"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
          >
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-warning to-destructive flex items-center justify-center shadow-lg">
                {type === "showHint" ? (
                  <Eye className="w-8 h-8 text-warning-foreground" />
                ) : (
                  <Lightbulb className="w-8 h-8 text-warning-foreground" />
                )}
              </div>
              
              <h3 className="text-xl font-bold text-foreground text-center">
                {text.title}
              </h3>
              
              <p className="text-sm text-muted-foreground text-center">
                {language === "sv" ? "Du har bara 2 försök kvar!" : 
                 language === "en" ? "You only have 2 attempts left!" : 
                 "Имаш само 2 покушаја!"}
              </p>
              
              <div className="flex gap-3 w-full">
                <Button
                  variant="outline"
                  onClick={onDecline}
                  className="flex-1 rounded-full border-2"
                >
                  {text.decline}
                </Button>
                <Button
                  onClick={onAccept}
                  className="flex-1 rounded-full bg-gradient-to-r from-warning to-destructive hover:opacity-90 text-warning-foreground font-bold shadow-lg"
                >
                  {text.button}
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default HintOffer;
