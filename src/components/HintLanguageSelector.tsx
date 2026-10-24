import { motion } from "framer-motion";
import ReactCountryFlag from "@/components/LocalFlag";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./ui/popover";
import { Button } from "./ui/button";

export type HintLanguage = "sv" | "en" | "sr";

interface HintLanguageSelectorProps {
  hintLanguage: HintLanguage;
  onHintLanguageChange: (language: HintLanguage) => void;
  disabled?: boolean;
}

const languageOptions: { code: HintLanguage; countryCode: string; name: string }[] = [
  { code: "sv", countryCode: "SE", name: "Svenska" },
  { code: "en", countryCode: "GB", name: "English" },
  { code: "sr", countryCode: "RS", name: "Српски" },
];

const getHintLabel = (lang: HintLanguage) => {
  if (lang === "sv") return "Ledtråd på:";
  if (lang === "en") return "Hint in:";
  return "Наговештај на:";
};

const HintLanguageSelector = ({ hintLanguage, onHintLanguageChange, disabled }: HintLanguageSelectorProps) => {
  const currentLang = languageOptions.find(l => l.code === hintLanguage) || languageOptions[0];

  return (
    <div className="flex items-center gap-2 flex-shrink-0">
      <span className="text-sm sm:text-base font-semibold text-muted-foreground whitespace-nowrap underline">{getHintLabel(hintLanguage)}</span>
      <Popover modal={true}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            disabled={disabled}
            className="h-6 w-6 sm:h-7 sm:w-7 p-0 rounded-full hover:bg-info/30 transition-all flex-shrink-0"
            title={hintLanguage === "sv" ? "Byt språk på ledtråden" : hintLanguage === "en" ? "Change hint language" : "Промени језик наговештаја"}
          >
            <ReactCountryFlag
              countryCode={currentLang.countryCode}
              svg
              style={{ width: '1.5em', height: '1.5em' }}
              className="rounded-sm"
            />
          </Button>
        </PopoverTrigger>
      <PopoverContent
        className="w-40 p-2 rounded-xl z-[9999] bg-background border-2 border-info/30 shadow-lg"
        align="start"
        side="bottom"
        sideOffset={4}
      >
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-1"
        >
          <p className="text-[10px] font-semibold text-muted-foreground px-1 pb-1">
            {hintLanguage === "sv" ? "Ledtrådsspråk" : hintLanguage === "en" ? "Hint language" : "Језик наговештаја"}
          </p>
          <div className="flex flex-col gap-0.5">
            {languageOptions.map((lang) => (
              <Button
                key={lang.code}
                size="sm"
                variant={hintLanguage === lang.code ? "default" : "ghost"}
                onClick={() => onHintLanguageChange(lang.code)}
                className="w-full rounded-lg justify-start text-left h-8 gap-2 text-xs"
              >
                <ReactCountryFlag
                  countryCode={lang.countryCode}
                  svg
                  style={{ width: '1.2em', height: '1.2em' }}
                  className="rounded-sm"
                />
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

export default HintLanguageSelector;

