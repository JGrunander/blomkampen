import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Lightbulb, Volume2, VolumeX, RotateCcw } from "lucide-react";
import { Button } from "./ui/button";
import HintLanguageSelector from "./HintLanguageSelector";
import type { HintLanguage } from "@/utils/hintLanguageHelper";
import { thematicCategories } from "@/utils/wordClassHelper";

interface HintCardProps {
  hint?: string;
  category?: string;
  language?: "sv" | "en" | "sr";
  hintLanguage?: HintLanguage;
  onHintLanguageChange?: (lang: HintLanguage) => void;
  onNewGame?: () => void;
  showHint?: boolean;
}

const HintCard = ({ 
  hint, 
  category, 
  language = "sv", 
  hintLanguage,
  onHintLanguageChange,
  onNewGame, 
  showHint = true,
}: HintCardProps) => {
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speechLang = hintLanguage || language;

  const speakHint = useCallback(() => {
    if (!hint || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (isSpeaking) {
      setIsSpeaking(false);
      return;
    }
    window.speechSynthesis.getVoices();
    const utterance = new SpeechSynthesisUtterance(hint);
    utterance.lang = speechLang === "sv" ? "sv-SE" : speechLang === "en" ? "en-US" : "sr-RS";
    utterance.rate = 0.75 + Math.random() * 0.15;
    utterance.pitch = 1.0 + Math.random() * 0.2;
    utterance.volume = 0.9 + Math.random() * 0.1;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    setTimeout(() => { window.speechSynthesis.speak(utterance); }, 50);
  }, [hint, speechLang, isSpeaking]);

  const getNewWordLabel = () => {
    if (language === "sv") return "Nytt ord";
    if (language === "en") return "New word";
    return "Нова реч";
  };

  const getReadHintTitle = () => {
    if (language === "sv") return "Läs upp ledtråden";
    if (language === "en") return "Read hint aloud";
    return "Прочитај наговештај";
  };


  return (
    <motion.div
      className="bg-info/15 border-2 border-info/40 rounded-xl py-1 sm:py-1.5 px-4 sm:px-6 max-w-2xl mx-2 shadow-sm"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.3 }}
    >
      <div className="relative flex items-center justify-between mb-0.5 w-full">
        {/* Left: Lightbulb */}
        <div className="flex-shrink-0">
          {showHint && category && (
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-info/30 flex items-center justify-center">
              <motion.div
                animate={{ rotate: [0, 15, -15, 0] }}
                transition={{ duration: 1, repeat: Infinity, repeatDelay: 3 }}
              >
                <Lightbulb className="w-4 h-4 sm:w-5 sm:h-5 text-info-foreground" />
              </motion.div>
            </div>
          )}
        </div>

        {/* Center: Category - visually centered between lightbulb and speaker */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ transform: 'translateX(-4.25rem)' }}>
          {showHint && category && (
            <span className="text-sm sm:text-base font-semibold text-foreground/80">
              {(() => {
                const cat = thematicCategories.find(c => c.key === category);
                return cat ? `${cat.emoji} ${cat[language]}` : category;
              })()}
            </span>
          )}
        </div>

        {/* Right: Speaker + Nytt ord buttons */}
        <div className="flex items-center gap-3 flex-shrink-0">
          {showHint && hint && (
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="outline"
                size="sm"
                onClick={speakHint}
                className={`h-10 w-10 sm:h-11 sm:w-11 p-0 rounded-full border-2 transition-all duration-200 shadow-lg ${
                  isSpeaking 
                    ? "bg-gradient-to-br from-teal-500 to-cyan-600 border-teal-400 text-white animate-pulse shadow-teal-300/50" 
                    : "bg-gradient-to-br from-teal-400 to-cyan-500 border-teal-300 text-white hover:from-teal-500 hover:to-cyan-600 hover:shadow-xl hover:scale-105 shadow-teal-200/50"
                }`}
                title={getReadHintTitle()}
              >
                {isSpeaking ? (
                  <VolumeX className="w-6 h-6 sm:w-6 sm:h-6" strokeWidth={3} />
                ) : (
                  <Volume2 className="w-6 h-6 sm:w-6 sm:h-6" strokeWidth={3} />
                )}
              </Button>
            </motion.div>
          )}
          {onNewGame && (
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="ghost"
                size="sm"
                onClick={onNewGame}
                className="h-10 sm:h-11 px-3.5 rounded-full bg-gradient-to-r from-amber-100/80 to-orange-100/80 hover:from-amber-200 hover:to-orange-200 border border-amber-300/50 gap-1.5 transition-all duration-200"
              >
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-400 flex items-center justify-center flex-shrink-0 shadow-sm">
                  <RotateCcw className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-white" strokeWidth={3} />
                </div>
                <span className="font-bold text-amber-700 text-xs sm:text-sm">{getNewWordLabel()}</span>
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
        </div>
      )}
    </motion.div>
  );
};

export default HintCard;
