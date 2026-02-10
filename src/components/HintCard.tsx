import { useState, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import { Lightbulb, Volume2, VolumeX, RotateCcw } from "lucide-react";
import { Button } from "./ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";
import HintLanguageSelector from "./HintLanguageSelector";
import type { HintLanguage } from "@/utils/hintLanguageHelper";
import { getWordClass, getWordClassLabel, getWordClassDescription, getAllWordClasses, getWordClassesTitle, getRandomDisplayLabel } from "@/utils/wordClassHelper";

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
  showHint = true 
}: HintCardProps) => {
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Random label: either word class or category name
  const displayLabel = useMemo(() => {
    if (!category) return "";
    return getRandomDisplayLabel(category, language);
  }, [category, language]);

  // Use hintLanguage for speech if available, otherwise fall back to language
  const speechLang = hintLanguage || language;

  const speakHint = useCallback(() => {
    if (!hint || !('speechSynthesis' in window)) return;
    
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();
    
    if (isSpeaking) {
      setIsSpeaking(false);
      return;
    }

    // Chrome bug workaround: trigger getVoices first
    window.speechSynthesis.getVoices();

    const utterance = new SpeechSynthesisUtterance(hint);
    utterance.lang = speechLang === "sv" ? "sv-SE" : speechLang === "en" ? "en-US" : "sr-RS";
    
    // Add natural variation to sound less mechanical
    utterance.rate = 0.75 + Math.random() * 0.15; // 0.75-0.90
    utterance.pitch = 1.0 + Math.random() * 0.2; // 1.0-1.2
    utterance.volume = 0.9 + Math.random() * 0.1; // 0.9-1.0
    
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = (e) => {
      console.error('Speech synthesis error:', e);
      setIsSpeaking(false);
    };
    
    setIsSpeaking(true);
    
    // Small delay to ensure voices are loaded
    setTimeout(() => {
      window.speechSynthesis.speak(utterance);
    }, 50);
  }, [hint, speechLang, isSpeaking]);

  // Removed - merged into getReadHintTitle below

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
      <div className="flex items-center mb-0.5 gap-1.5 sm:gap-2">
        {/* Left: Lightbulb */}
        <div className="flex items-center flex-shrink-0">
          {showHint && category && (
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-info/30 flex items-center justify-center">
              <motion.div
                animate={{ rotate: [0, 15, -15, 0] }}
                transition={{ duration: 1, repeat: Infinity, repeatDelay: 3 }}
              >
                <Lightbulb className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-info-foreground" />
              </motion.div>
            </div>
          )}
        </div>
        
        {/* Center: Category + Word class */}
        {showHint && category && (
          <div className="flex-1 flex items-center justify-center gap-1.5 px-1">
            <TooltipProvider delayDuration={200}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="text-[10px] sm:text-xs font-medium text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-full cursor-help border border-border/50 whitespace-nowrap">
                    {displayLabel}
                  </span>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="max-w-[260px] text-xs leading-relaxed p-3">
                  <p className="font-bold text-sm mb-1.5">{getWordClassesTitle(language)}</p>
                  <ul className="space-y-1.5">
                    {getAllWordClasses().map((wc) => {
                      const isActive = wc === getWordClass(category);
                      return (
                        <li key={wc} className={isActive ? "font-semibold" : "opacity-70"}>
                          <span className="font-medium">{getWordClassLabel(wc, language)}</span>
                          {isActive && " ✓"}
                          <p className="text-[10px] leading-tight mt-0.5">{getWordClassDescription(wc, language)}</p>
                        </li>
                      );
                    })}
                  </ul>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        )}
        
        {/* Right: Speaker + Nytt ord buttons */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Speaker button - only show if hints are enabled */}
          {showHint && hint && (
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                variant="outline"
                size="sm"
                onClick={speakHint}
                className={`h-9 w-9 sm:h-10 sm:w-10 p-0 rounded-full border-2 transition-all duration-200 shadow-lg ${
                  isSpeaking 
                    ? "bg-gradient-to-br from-teal-500 to-cyan-600 border-teal-400 text-white animate-pulse shadow-teal-300/50" 
                    : "bg-gradient-to-br from-teal-400 to-cyan-500 border-teal-300 text-white hover:from-teal-500 hover:to-cyan-600 hover:shadow-xl hover:scale-105 shadow-teal-200/50"
                }`}
                title={getReadHintTitle()}
              >
                {isSpeaking ? (
                  <VolumeX className="w-5 h-5 sm:w-5.5 sm:h-5.5" />
                ) : (
                  <Volume2 className="w-5 h-5 sm:w-5.5 sm:h-5.5" />
                )}
              </Button>
            </motion.div>
          )}
          {/* Nytt ord button - always show */}
          {onNewGame && (
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                variant="ghost"
                size="sm"
                onClick={onNewGame}
                className="h-9 sm:h-10 px-3 rounded-full bg-gradient-to-r from-amber-100/80 to-orange-100/80 hover:from-amber-200 hover:to-orange-200 border border-amber-300/50 gap-1.5 transition-all duration-200"
              >
                <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-gradient-to-br from-amber-400 to-orange-400 flex items-center justify-center flex-shrink-0 shadow-sm">
                  <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                </div>
                <span className="font-bold text-amber-700 text-xs sm:text-sm">{getNewWordLabel()}</span>
              </Button>
            </motion.div>
          )}
        </div>
      </div>
      {showHint && hint && (
        <div className="flex items-center gap-2 justify-center">
          {/* Hint language selector - integrated with hint text */}
          {onHintLanguageChange && hintLanguage && (
            <HintLanguageSelector
              hintLanguage={hintLanguage}
              onHintLanguageChange={onHintLanguageChange}
            />
          )}
          <p className="text-foreground font-medium text-sm sm:text-base leading-snug">{hint}</p>
        </div>
      )}
    </motion.div>
  );
};

export default HintCard;
