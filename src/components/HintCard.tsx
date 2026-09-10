import { motion } from "framer-motion";
import { RotateCcw, Volume2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "./ui/button";
import HintLanguageSelector from "./HintLanguageSelector";
import type { HintLanguage } from "@/utils/hintLanguageHelper";
import { isAudioMuted } from "@/utils/audioMute";
import { speakText } from "@/utils/speechHelper";
import { thematicCategories, getWordClass, getWordClassLabel } from "@/utils/wordClassHelper";

interface HintCardProps {
  hint?: string;
  category?: string;
  language?: "sv" | "en" | "sr";
  hintLanguage?: HintLanguage;
  onHintLanguageChange?: (lang: HintLanguage) => void;
  onNewGame?: () => void;
  showHint?: boolean;
  word?: string;
}

const HintCard = ({ 
  hint, 
  category, 
  language = "sv", 
  hintLanguage,
  onHintLanguageChange,
  onNewGame, 
  showHint = true,
  word,
}: HintCardProps) => {
  const [muted, setMuted] = useState(isAudioMuted);

  useEffect(() => {
    const update = () => setMuted(isAudioMuted());
    window.addEventListener("storage", update);
    const interval = setInterval(update, 200);
    return () => {
      window.removeEventListener("storage", update);
      clearInterval(interval);
    };
  }, []);

  const handleSpeak = () => {
    if (!word) return;
    const text = showHint && hint ? `${word}. ${hint}` : word;
    speakText(text, language);
  };
  const getNewWordLabel = () => {
    if (language === "sv") return "Nytt ord";
    if (language === "en") return "New word";
    return "Нова реч";
  };


  return (
    <motion.div
      className="bg-info/15 border-2 border-info/40 rounded-xl py-1 sm:py-1.5 pl-2 pr-1 sm:pl-3 sm:pr-1.5 max-w-2xl mx-2 shadow-sm"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.3 }}
    >
      <div className="flex items-center mb-0.5 w-full gap-1.5">
        {/* Left spacer to balance the right side so category stays centered */}
        <div className="flex-1" />

        {/* Center: Word class + Category - always show category, word class only with hints */}
        <div className="flex items-center justify-center gap-1.5">
          {category && (
            <>
              {showHint && !["särskrivning", "open compound", "hyphenated compound", "closed compound"].includes(getWordClass(category)) && (
                <span className="text-xs sm:text-sm font-bold text-foreground uppercase tracking-wide">
                  ({getWordClassLabel(getWordClass(category), language)})
                </span>
              )}
              <span className="text-sm sm:text-base font-semibold text-foreground/80 -ml-1">
                {(() => {
                  const cat = thematicCategories.find(c => c.key === category);
                  return cat ? `${cat.emoji} ${cat[language]}` : category;
                })()}
              </span>
            </>
          )}
        </div>

        {/* Right: Audio read-aloud + Nytt ord button */}
        <div className="flex-1 flex items-center justify-end gap-1.5 sm:gap-2">
          {!muted && word && (
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSpeak}
              className="flex-shrink-0 w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-violet-400 to-purple-500 text-white shadow-md hover:shadow-lg transition-all flex items-center justify-center border border-white/30"
              title={language === "sv" ? "Läs upp ord och ledtråd" : language === "en" ? "Read word and hint aloud" : "Прочитај реч и наговештај"}
              aria-label={language === "sv" ? "Läs upp ord och ledtråd" : language === "en" ? "Read word and hint aloud" : "Прочитај реч и наговештај"}
            >
              <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </motion.button>
          )}
          {onNewGame && (
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="ghost"
                size="sm"
                onClick={onNewGame}
                className="h-10 sm:h-11 px-3.5 rounded-full border border-teal-400/50 gap-1.5 transition-all duration-200"
                style={{ background: 'linear-gradient(to right, #5BC0BE, #3A9E9B)' }}
                onMouseEnter={e => e.currentTarget.style.background = 'linear-gradient(to right, #4aafad, #2f8d8a)'}
                onMouseLeave={e => e.currentTarget.style.background = 'linear-gradient(to right, #5BC0BE, #3A9E9B)'}
              >
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-400 flex items-center justify-center flex-shrink-0 shadow-sm">
                  <RotateCcw className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-white" strokeWidth={3} />
                </div>
                <span className="font-extrabold text-white text-xs sm:text-sm">{getNewWordLabel()}</span>
              </Button>
            </motion.div>
          )}
        </div>
      </div>
      {showHint && hint && (
        <div className="flex items-center gap-2 justify-center">
          {onHintLanguageChange && hintLanguage && (
            <HintLanguageSelector
              hintLanguage={hintLanguage}
              onHintLanguageChange={onHintLanguageChange}
            />
          )}
          <p className="text-foreground font-medium text-base sm:text-lg leading-snug">{hint}</p>
          {!muted && word && (
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSpeak}
              className="ml-1 flex-shrink-0 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#FF9F68] text-white shadow-md hover:shadow-lg transition-all flex items-center justify-center"
              title={language === "sv" ? "Läs upp ord och ledtråd" : language === "en" ? "Read word and hint aloud" : "Прочитај реч и наговештај"}
              aria-label={language === "sv" ? "Läs upp ord och ledtråd" : language === "en" ? "Read word and hint aloud" : "Прочитај реч и наговештај"}
            >
              <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </motion.button>
          )}
        </div>
      )}
    </motion.div>
  );
};

export default HintCard;
