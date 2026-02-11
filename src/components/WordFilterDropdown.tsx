import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "./ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import {
  type WordFilter,
  getFilterLabel,
  getClassCategoryTitle,
  thematicCategories,
  wordClassOptions,
  getWordClassDescription,
} from "@/utils/wordClassHelper";

interface WordFilterDropdownProps {
  language: "sv" | "en" | "sr";
  wordFilter: WordFilter;
  onWordFilterChange: (filter: WordFilter) => void;
}

const WordFilterDropdown = ({ language, wordFilter, onWordFilterChange }: WordFilterDropdownProps) => {
  const [open, setOpen] = useState(false);
  const getAllLabel = () => language === "sv" ? "Alla" : language === "en" ? "All" : "Све";
  const getWordClassSectionLabel = () => language === "sv" ? "Ordklasser" : language === "en" ? "Word classes" : "Врсте речи";
  const getCategorySectionLabel = () => language === "sv" ? "Kategorier" : language === "en" ? "Categories" : "Категорије";

  const isFilterActive = (f: WordFilter) => {
    if (f.type === "all" && wordFilter.type === "all") return true;
    if (f.type === "wordclass" && wordFilter.type === "wordclass") return f.wordClass === wordFilter.wordClass;
    if (f.type === "category" && wordFilter.type === "category") return f.categoryKey === wordFilter.categoryKey;
    return false;
  };

  const handleSelect = (filter: WordFilter) => {
    onWordFilterChange(filter);
    setOpen(false);
  };

  return (
    <Popover modal={true} open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-foreground/90 bg-muted/70 hover:bg-muted/90 px-3 py-1.5 sm:py-2 rounded-full cursor-pointer border border-border/60 whitespace-nowrap transition-colors shadow-sm">
          <span className="text-muted-foreground font-bold">{getClassCategoryTitle(language)}:</span>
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
          <Button
            size="sm"
            variant={wordFilter.type === "all" ? "default" : "ghost"}
            onClick={() => handleSelect({ type: "all" })}
            className="w-full rounded-lg justify-start text-left h-7 text-xs"
          >
            ✨ {getAllLabel()}
          </Button>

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
                onClick={() => handleSelect(filter)}
                className="w-full rounded-lg justify-start text-left h-7 text-xs gap-1.5"
                title={getWordClassDescription(wc.key, language)}
              >
                <span>{wc[language]}</span>
              </Button>
            );
          })}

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
                onClick={() => handleSelect(filter)}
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
  );
};

export default WordFilterDropdown;
