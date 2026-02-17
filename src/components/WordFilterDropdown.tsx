import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Button } from "./ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import {
  type WordFilter,
  getFilterLabel,
  getClassCategoryTitle,
  thematicCategories,
  parentCategories,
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
  const [expandedParents, setExpandedParents] = useState<Set<string>>(new Set());
  const getAllLabel = () => language === "sv" ? "Alla" : language === "en" ? "All" : "Све";
  const getWordClassSectionLabel = () => language === "sv" ? "Ordklasser" : language === "en" ? "Word classes" : "Врсте речи";
  const getCategorySectionLabel = () => language === "sv" ? "Kategorier" : language === "en" ? "Categories" : "Категорије";
  const getPopCultureLabel = () => language === "sv" ? "Populärkultur & Världen" : language === "en" ? "Pop culture & World" : "Поп култура и Свет";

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

  const toggleParent = (key: string) => {
    setExpandedParents(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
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
        className="w-[340px] sm:w-[420px] p-3 rounded-xl z-[9999] bg-background border-2 border-info/30 shadow-lg"
        align="center"
        side="bottom"
        sideOffset={4}
      >
        <div className="max-h-[60vh] overflow-y-auto space-y-2">
          {/* Alla */}
          <Button
            size="sm"
            variant={wordFilter.type === "all" ? "default" : "ghost"}
            onClick={() => handleSelect({ type: "all" })}
            className="rounded-lg justify-start text-left h-8 text-sm px-2 font-semibold"
          >
            ✨ {getAllLabel()}
          </Button>

          {/* Ordklasser */}
          <p className="text-xs sm:text-sm font-bold text-foreground px-1 pt-3 pb-1 uppercase tracking-wider">
            {getWordClassSectionLabel()}
          </p>
          <div className="flex flex-wrap gap-1">
            {wordClassOptions
              .filter((wc) => {
                // Särskrivning only for Swedish
                if (wc.key === "särskrivning") return language === "sv";
                // English compound types only for English
                if (wc.key === "open compound" || wc.key === "hyphenated compound" || wc.key === "closed compound") return language === "en";
                return true;
              })
              .map((wc) => {
              const filter: WordFilter = { type: "wordclass", wordClass: wc.key };
              return (
                <Button
                  key={wc.key}
                  size="sm"
                  variant={isFilterActive(filter) ? "default" : "ghost"}
                  onClick={() => handleSelect(filter)}
                  className="rounded-lg justify-start text-left h-8 text-sm gap-1 px-2.5 font-semibold"
                  title={getWordClassDescription(wc.key, language)}
                >
                  {wc[language]}
                </Button>
              );
            })}
          </div>

          {/* Kategorier */}
          <p className="text-xs sm:text-sm font-bold text-foreground px-1 pt-3 pb-1 uppercase tracking-wider">
            {getCategorySectionLabel()}
          </p>
          <div className="flex flex-wrap gap-1">
            {thematicCategories
              .filter((cat) => {
                // Särskrivningar category only for Swedish
                if (cat.key === "Särskrivningar") return language === "sv";
                // English compound categories only for English
                if (cat.key === "OpenCompounds" || cat.key === "HyphenatedCompounds" || cat.key === "ClosedCompounds") return language === "en";
                return true;
              })
              .map((cat) => {
              const filter: WordFilter = { type: "category", categoryKey: cat.key };
              return (
                <Button
                  key={cat.key}
                  size="sm"
                  variant={isFilterActive(filter) ? "default" : "ghost"}
                  onClick={() => handleSelect(filter)}
                  className="rounded-lg justify-start text-left h-8 text-sm gap-1 px-2.5 font-semibold"
                >
                  <span>{cat.emoji}</span>
                  <span>{cat[language]}</span>
                </Button>
              );
            })}
          </div>

          {/* Populärkultur & Världen */}
          <p className="text-xs sm:text-sm font-bold text-foreground px-1 pt-3 pb-1 uppercase tracking-wider">
            {getPopCultureLabel()}
          </p>
          {parentCategories.map((parent) => {
            const isExpanded = expandedParents.has(parent.key);
            const hasChildren = parent.children.length > 0;
            return (
              <div key={parent.key}>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => hasChildren ? toggleParent(parent.key) : undefined}
                  className={`rounded-lg justify-start text-left h-8 text-sm gap-1.5 px-2.5 font-semibold ${!hasChildren ? 'opacity-50 cursor-default' : ''}`}
                >
                  <span>{parent.emoji}</span>
                  <span>{parent[language]}</span>
                  {hasChildren && (
                    <ChevronDown className={`w-3 h-3 text-muted-foreground transition-transform ${isExpanded ? '' : '-rotate-90'}`} />
                  )}
                </Button>
                {isExpanded && (
                  <div className="flex flex-wrap gap-1 pl-4 pt-1">
                    {parent.children.length > 1 && (
                      <Button
                        size="sm"
                        variant={isFilterActive({ type: "category", categoryKey: parent.key }) ? "default" : "ghost"}
                        onClick={() => handleSelect({ type: "category", categoryKey: parent.key })}
                        className="rounded-lg justify-start text-left h-8 text-sm gap-1 px-2.5 font-semibold"
                      >
                        <span>✨</span>
                        <span>{getAllLabel()}</span>
                      </Button>
                    )}
                    {parent.children.map((sub) => {
                      const filter: WordFilter = { type: "category", categoryKey: sub.key };
                      return (
                        <Button
                          key={sub.key}
                          size="sm"
                          variant={isFilterActive(filter) ? "default" : "ghost"}
                          onClick={() => handleSelect(filter)}
                          className="rounded-lg justify-start text-left h-8 text-sm gap-1 px-2.5 font-semibold"
                        >
                          <span>{sub.emoji}</span>
                          <span>{sub[language]}</span>
                        </Button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default WordFilterDropdown;
