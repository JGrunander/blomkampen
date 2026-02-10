import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Lightbulb, Volume2, VolumeX, RotateCcw, ChevronDown } from "lucide-react";
import { Button } from "./ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import HintLanguageSelector from "./HintLanguageSelector";
import type { HintLanguage } from "@/utils/hintLanguageHelper";
import {
  type WordFilter,
  getFilterLabel,
  getClassCategoryTitle,
  thematicCategories,
  wordClassOptions,
  getWordClassDescription,
} from "@/utils/wordClassHelper";

interface HintCardProps {
  hint?: string;
  category?: string;
  language?: "sv" | "en" | "sr";
  hintLanguage?: HintLanguage;
  onHintLanguageChange?: (lang: HintLanguage) => void;
  onNewGame?: () => void;
  showHint?: boolean;
  wordFilter?: WordFilter;
  onWordFilterChange?: (filter: WordFilter) => void;
}

const HintCard = ({ 
  hint, 
  category, 
  language = "sv", 
  hintLanguage,
  onHintLanguageChange,
  onNewGame, 
  showHint = true,
  wordFilter = { type: "all" },
  onWordFilterChange,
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

  const getAllLabel = () => language === "sv" ? "Alla" : language === "en" ? "All" : "Све";
  const getWordClassSectionLabel = () => language === "sv" ? "Ordklasser" : language === "en" ? "Word classes" : "Врсте речи";
  const getCategorySectionLabel = () => language === "sv" ? "Kategorier" : language === "en" ? "Categories" : "Категорије";

  const isFilterActive = (f: WordFilter) => {
    if (f.type === "all" && wordFilter.type === "all") return true;
    if (f.type === "wordclass" && wordFilter.type === "wordclass") return f.wordClass === wordFilter.wordClass;
    if (f.type === "category" && wordFilter.type === "category") return f.categoryKey === wordFilter.categoryKey;
    return false;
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
        
        {/* Center: Filter dropdown */}
        {showHint && category && onWordFilterChange && (
          <div className="flex-1 flex items-center justify-center gap-1.5 px-1">
            <Popover modal={true}>
              <PopoverTrigger asChild>
                <button className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-foreground/90 bg-muted/70 hover:bg-muted/90 px-3 py-1 sm:py-1.5 rounded-full cursor-pointer border border-border/60 whitespace-nowrap transition-colors shadow-sm">
                  <span className="text-muted-foreground font-medium">{getClassCategoryTitle(language)}:</span>
                  <span className="font-bold text-foreground">{getFilterLabel(wordFilter, language)}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-muted-foreground/70" />
                </button>
              </PopoverTrigger>
              <PopoverContent
                className="w-52 p-2 rounded-xl z-[9999] bg-background border-2 border-info/30 shadow-lg"
                align="center"
                side="bottom"
                sideOffset={4}
              >
                <div className="space-y-1.5">
                  {/* All */}
                  <Button
                    size="sm"
                    variant={wordFilter.type === "all" ? "default" : "ghost"}
                    onClick={() => onWordFilterChange({ type: "all" })}
                    className="w-full rounded-lg justify-start text-left h-7 text-xs"
                  >
                    ✨ {getAllLabel()}
                  </Button>

                  {/* Word classes section */}
                  <p className="text-[10px] font-bold text-muted-foreground px-1 pt-1 uppercase tracking-wider">
                    {getWordClassSectionLabel()}
                  </p>
                  {wordClassOptions.map((wc) => {
                    const filter: WordFilter = { type: "wordclass", wordClass: wc.key };
                    return (
                      <Button
                        key={wc.key}
                        size="sm"
                        variant={isFilterActive(filter) ? "default" : "ghost"}
                        onClick={() => onWordFilterChange(filter)}
                        className="w-full rounded-lg justify-start text-left h-7 text-xs gap-1.5"
                        title={getWordClassDescription(wc.key, language)}
                      >
                        <span>{wc[language]}</span>
                      </Button>
                    );
                  })}

                  {/* Categories section */}
                  <p className="text-[10px] font-bold text-muted-foreground px-1 pt-1 uppercase tracking-wider">
                    {getCategorySectionLabel()}
                  </p>
                  {thematicCategories.map((cat) => {
                    const filter: WordFilter = { type: "category", categoryKey: cat.key };
                    return (
                      <Button
                        key={cat.key}
                        size="sm"
                        variant={isFilterActive(filter) ? "default" : "ghost"}
                        onClick={() => onWordFilterChange(filter)}
                        className="w-full rounded-lg justify-start text-left h-7 text-xs gap-1.5"
                      >
                        <span>{cat.emoji}</span>
                        <span>{cat[language]}</span>
                      </Button>
                    );
                  })}
                </div>
              </PopoverContent>
            </Popover>
          </div>
        )}
        
        {/* Right: Speaker + Nytt ord buttons */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {showHint && hint && (
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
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
          {onNewGame && (
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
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
