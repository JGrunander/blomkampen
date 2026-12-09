import {gameText} from '@/content/gameLocale';
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { Button } from "./ui/button";
import { useSystemReducedMotion } from '@/hooks/useSystemReducedMotion';

interface HintOfferProps {
  show: boolean;
  type: "showHint" | "easyHint" | "revealLetter";
  language: import('@/content/validation').ContentLanguage;
  onAccept: () => void;
  onDismiss?: () => void;
  buttonLabel?: string;
}

const HintOffer = ({ show, type, language, onAccept, onDismiss, buttonLabel }: HintOfferProps) => {
  const reduceMotion = useSystemReducedMotion();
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
      if (language === "sv") return { title: "Hjälp?", button: "Visa en\nbokstav" };
      if (language === "en") return { title: "Help?", button: "Reveal a\nletter?" };
      return { title: "Помоћ?", button: "Открij\nслово?" };
    }
  };
  
  const label = buttonLabel ?? getText().button;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          data-letter-hint={type === "revealLetter" ? "" : undefined}
          className={type === "revealLetter" ? "relative w-[6rem] sm:w-[7rem]" : "bg-warning/30 border border-warning/60 rounded-lg py-1.5 px-3 shadow-sm"}
          initial={reduceMotion ? false : { opacity: 0, scale: 0.8, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: -10 }}
          transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 25 }}
        >
          {type === "revealLetter" ? (
            <button
              type="button"
              onClick={onAccept}
              aria-label={label.replace(/\n/g, " ")}
              className="flex min-h-[6rem] sm:min-h-[7rem] w-full flex-col items-center justify-center gap-2 rounded-2xl border border-amber-300 bg-gradient-to-br from-white via-amber-50 to-amber-100 px-2 py-3 text-amber-950 shadow-[0_3px_0_#fcd34d,0_6px_12px_#b4530920] transition-shadow hover:border-amber-400 hover:shadow-[0_3px_0_#fbbf24,0_7px_14px_#b4530928] active:shadow-sm focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-amber-600 focus-visible:outline-offset-4 motion-reduce:transition-none"
            >
              <span aria-hidden="true" className="grid h-8 w-8 sm:h-9 sm:w-9 place-items-center rounded-full bg-amber-200/70 text-amber-700">
                <svg width="23" height="23" viewBox="0 0 24 24" fill="none">
                  <path d="M3 12s3-7 9-7 9 7 9 7-3 7-9 7-9-7-9-7Z" stroke="currentColor" strokeWidth="2" />
                  <circle cx="12" cy="12" r="3" fill="currentColor" />
                </svg>
              </span>
              <span className="max-w-full whitespace-pre-line break-words text-center text-[.875rem] sm:text-base font-extrabold leading-tight">{label}</span>
            </button>
          ) : (
          <Button
            onClick={onAccept}
            size="sm"
            className="h-auto py-1 px-2.5 text-[9px] leading-tight rounded-full bg-gradient-to-r from-warning to-destructive hover:opacity-90 text-warning-foreground font-bold shadow-sm whitespace-pre-line text-center max-w-[4.5rem]"
          >
            {label}
          </Button>
          )}
          {onDismiss && (
            <button type="button" onClick={onDismiss}
              aria-label={gameText(language, "Stäng ledtråden", "Close hint", "Затвори помоћ")}
              className="absolute -right-2 -top-2 grid size-11 place-items-center rounded-full text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <span className="grid size-6 place-items-center rounded-full bg-slate-900 text-white">
                <X aria-hidden="true" className="size-4" />
              </span>
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default HintOffer;

