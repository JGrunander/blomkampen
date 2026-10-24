import {Link} from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronDown, Languages } from "lucide-react";
import ReactCountryFlag from "@/components/LocalFlag";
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

const languageOptions: { code: Language; countryCode: string; name: string }[] = [
  { code: "sv", countryCode: "SE", name: "Svenska" },
  { code: "en", countryCode: "GB", name: "English" },
  { code: "sr", countryCode: "RS", name: "Српски" },
];

const getWordLabel = (lang: Language) => {
  if (lang === "sv") return "Ord på:";
  if (lang === "en") return "Word in:";
  return "Реч на:";
};

const LanguageSelector = ({ language, onLanguageChange, disabled }: LanguageSelectorProps) => {
  const currentLang = languageOptions.find(l => l.code === language) || languageOptions[0];

  return (
    <div className="relative z-50 pointer-events-auto flex items-center gap-2">
      <span className="text-sm sm:text-base font-semibold text-muted-foreground whitespace-nowrap underline">{getWordLabel(language)}</span>
      <Popover modal={true}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            disabled={disabled}
            className="rounded-full border-2 border-primary/30 hover:border-primary hover:bg-primary/10 btn-bounce h-9 sm:h-11 px-2.5 sm:px-3.5 gap-1.5"
          >
            <ReactCountryFlag
              countryCode={currentLang.countryCode}
              svg
              style={{ width: '2.1em', height: '2.1em' }}
              className="rounded-sm"
            />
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
              {language === "sv" ? "Välj språk" : language === "en" ? "Choose language" : "Изабери језик"}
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
                  <ReactCountryFlag
                    countryCode={lang.countryCode}
                    svg
                    style={{ width: '1.5em', height: '1.5em' }}
                    className="rounded-sm"
                  />
                  <span className="font-medium">{lang.name}</span>
                </Button>
              ))}
              <Link className="block rounded-xl px-3 py-2 text-sm underline" to={`/?mode=words&lang=${language}`}>{language==='sv'?'Träna mellan språk':language==='en'?'More language exercises':'Више језичких вежби'}</Link>
            </div>
          </motion.div>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default LanguageSelector;

