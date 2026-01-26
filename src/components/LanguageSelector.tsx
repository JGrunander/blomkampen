import { motion } from "framer-motion";
import { ChevronDown, Languages } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./ui/popover";
import { Button } from "./ui/button";

export type Language = "sv" | "en" | "sr";

interface LanguageSelectorProps {
  language: Language;
  onLanguageChange: (language: Language) => void;
  disabled?: boolean;
}

const languageOptions: { code: Language; flag: string; name: string }[] = [
  { code: "sv", flag: "🇸🇪", name: "Svenska" },
  { code: "en", flag: "🇬🇧", name: "English" },
  { code: "sr", flag: "🇷🇸", name: "Srpski" },
];

const LanguageSelector = ({ language, onLanguageChange, disabled }: LanguageSelectorProps) => {
  const currentLang = languageOptions.find(l => l.code === language) || languageOptions[0];

  return (
    <div className="relative z-50 pointer-events-auto">
      <Popover modal={true}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            disabled={disabled}
            className="rounded-full border-2 border-primary/30 hover:border-primary hover:bg-primary/10 btn-bounce text-[10px] sm:text-sm h-8 sm:h-10 px-3 sm:px-4 gap-1.5"
          >
            <span className="text-base sm:text-lg">{currentLang.flag}</span>
            <span className="font-semibold">{currentLang.code.toUpperCase()}</span>
            <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-muted-foreground" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-48 p-3 rounded-2xl z-[9999] bg-background border-2 border-primary/20 shadow-xl"
          align="center"
          side="bottom"
          sideOffset={8}
        >
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-2"
          >
            <h3 className="font-bold text-sm text-foreground flex items-center gap-2 pb-2 border-b border-border">
              <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
                <Languages className="w-4 h-4 text-primary" />
              </div>
              Språk / Language
            </h3>

            <div className="flex flex-col gap-1">
              {languageOptions.map((lang) => (
                <Button
                  key={lang.code}
                  size="sm"
                  variant={language === lang.code ? "default" : "ghost"}
                  onClick={() => onLanguageChange(lang.code)}
                  className="w-full rounded-xl justify-start text-left h-10 gap-2.5"
                >
                  <span className="text-xl">{lang.flag}</span>
                  <span className="font-medium">{lang.name}</span>
                </Button>
              ))}
            </div>
          </motion.div>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default LanguageSelector;
