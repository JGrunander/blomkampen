import { motion } from "framer-motion";

export type Language = "sv" | "en" | "sr";

interface LanguageSelectorProps {
  language: Language;
  onLanguageChange: (language: Language) => void;
  disabled?: boolean;
}

const LanguageSelector = ({ language, onLanguageChange, disabled }: LanguageSelectorProps) => {
  return (
    <motion.div
      className="flex bg-muted/50 rounded-xl p-1 border border-primary/20"
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.2 }}
    >
      <button
        onClick={() => onLanguageChange("sv")}
        disabled={disabled}
        className={`
          px-2 py-1 rounded-md text-xs font-semibold transition-all duration-200
          ${language === "sv" 
            ? "bg-primary text-primary-foreground shadow-md" 
            : "text-muted-foreground hover:text-foreground hover:bg-muted"
          }
          ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}
        `}
      >
        🇸🇪 SV
      </button>
      <button
        onClick={() => onLanguageChange("en")}
        disabled={disabled}
        className={`
          px-2 py-1 rounded-md text-xs font-semibold transition-all duration-200
          ${language === "en" 
            ? "bg-primary text-primary-foreground shadow-md" 
            : "text-muted-foreground hover:text-foreground hover:bg-muted"
          }
          ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}
        `}
      >
        🇬🇧 EN
      </button>
      <button
        onClick={() => onLanguageChange("sr")}
        disabled={disabled}
        className={`
          px-2 py-1 rounded-md text-xs font-semibold transition-all duration-200
          ${language === "sr" 
            ? "bg-primary text-primary-foreground shadow-md" 
            : "text-muted-foreground hover:text-foreground hover:bg-muted"
          }
          ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}
        `}
      >
        🇷🇸 SR
      </button>
    </motion.div>
  );
};

export default LanguageSelector;
