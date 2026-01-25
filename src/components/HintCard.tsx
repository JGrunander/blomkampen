import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Lightbulb, Volume2, VolumeX } from "lucide-react";
import { Button } from "./ui/button";

interface HintCardProps {
  hint: string;
  category: string;
  language?: "sv" | "en" | "sr";
}

const HintCard = ({ hint, category, language = "sv" }: HintCardProps) => {
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speakHint = useCallback(() => {
    if ('speechSynthesis' in window) {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();
      
      if (isSpeaking) {
        setIsSpeaking(false);
        return;
      }

      const utterance = new SpeechSynthesisUtterance(hint);
      utterance.lang = language === "sv" ? "sv-SE" : language === "en" ? "en-US" : "sr-RS";
      
      // Add natural variation to sound less mechanical
      utterance.rate = 0.75 + Math.random() * 0.15; // 0.75-0.90
      utterance.pitch = 1.0 + Math.random() * 0.2; // 1.0-1.2
      utterance.volume = 0.9 + Math.random() * 0.1; // 0.9-1.0
      
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      
      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    }
  }, [hint, language, isSpeaking]);

  const getReadHintLabel = () => {
    if (language === "sv") return "Läs upp ledtråden";
    if (language === "en") return "Read hint aloud";
    return "Прочитај наговештај";
  };

  return (
    <motion.div
      className="bg-info/15 border-2 border-info/40 rounded-2xl p-3 sm:p-4 max-w-md mx-2 shadow-sm"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.3 }}
    >
      <div className="flex items-center gap-2 mb-1.5">
        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-info/30 flex items-center justify-center flex-shrink-0">
          <motion.div
            animate={{ rotate: [0, 15, -15, 0] }}
            transition={{ duration: 1, repeat: Infinity, repeatDelay: 3 }}
          >
            <Lightbulb className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-info-foreground" />
          </motion.div>
        </div>
        <span className="text-xs sm:text-sm font-semibold text-info-foreground">{category}</span>
        <motion.div
          className="ml-auto"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        >
          <Button
            variant="outline"
            size="sm"
            onClick={speakHint}
            className={`h-8 w-8 sm:h-9 sm:w-9 p-0 rounded-full border-2 transition-all duration-200 ${
              isSpeaking 
                ? "bg-info border-info-foreground text-info-foreground animate-pulse" 
                : "bg-info/20 border-info/50 text-info-foreground hover:bg-info/40 hover:border-info"
            }`}
            title={getReadHintLabel()}
          >
            {isSpeaking ? (
              <VolumeX className="w-4 h-4 sm:w-5 sm:h-5" />
            ) : (
              <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />
            )}
          </Button>
        </motion.div>
      </div>
      <p className="text-foreground font-medium text-sm sm:text-base leading-snug">{hint}</p>
    </motion.div>
  );
};

export default HintCard;
