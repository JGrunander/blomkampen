import { useState, useCallback } from "react";
import { ChevronDown, Check, ListChecks } from "lucide-react";
import { Button } from "./ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import {
  type WordFilter,
  type MultiSelection,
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
  const [multiMode, setMultiMode] = useState(false);
  const [multiSelections, setMultiSelections] = useState<MultiSelection[]>([]);

  const getAllLabel = () => language === "sv" ? "Alla" : language === "en" ? "All" : "Све";
  const getWordClassSectionLabel = () => language === "sv" ? "Ordklasser" : language === "en" ? "Word classes" : "Врсте речи";
  const getCategorySectionLabel = () => language === "sv" ? "Kategorier" : language === "en" ? "Categories" : "Категорије";
  const getPopCultureLabel = () => language === "sv" ? "Populärkultur & Världen" : language === "en" ? "Pop culture & World" : "Поп култура и Свет";
  const getMultiSelectLabel = () => language === "sv" ? "Välj flera" : language === "en" ? "Multi-select" : "Више избора";
  const getStartLabel = () => language === "sv" ? "Starta!" : language === "en" ? "Start!" : "Почни!";

  const isFilterActive = (f: WordFilter) => {
    if (multiMode) return false;
    if (f.type === "all" && wordFilter.type === "all") return true;
    if (f.type === "wordclass" && wordFilter.type === "wordclass") return f.wordClass === wordFilter.wordClass;
    if (f.type === "category" && wordFilter.type === "category") return f.categoryKey === wordFilter.categoryKey;
    return false;
  };

  const isMultiSelected = useCallback((sel: MultiSelection) => {
    return multiSelections.some(s => s.kind === sel.kind && s.key === sel.key);
  }, [multiSelections]);

  const toggleMultiSelection = useCallback((sel: MultiSelection) => {
    setMultiSelections(prev => {
      const exists = prev.some(s => s.kind === sel.kind && s.key === sel.key);
      if (exists) return prev.filter(s => !(s.kind === sel.kind && s.key === sel.key));
      return [...prev, sel];
    });
  }, []);

  const handleSelect = (filter: WordFilter) => {
    if (multiMode) return; // Don't do single-select in multi mode
    onWordFilterChange(filter);
    setOpen(false);
  };

  const handleMultiStart = () => {
    if (multiSelections.length === 0) return;
    if (multiSelections.length === 1) {
      const s = multiSelections[0];
      if (s.kind === "wordclass") {
        onWordFilterChange({ type: "wordclass", wordClass: s.key });
      } else {
        onWordFilterChange({ type: "category", categoryKey: s.key });
      }
    } else {
      onWordFilterChange({ type: "multi", selections: multiSelections });
    }
    setMultiMode(false);
    setMultiSelections([]);
    setOpen(false);
  };

  const toggleMultiMode = () => {
    if (multiMode) {
      setMultiMode(false);
      setMultiSelections([]);
    } else {
      setMultiMode(true);
      setMultiSelections([]);
    }
  };

  const toggleParent = (key: string) => {
    setExpandedParents(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const renderCheckbox = (sel: MultiSelection) => {
    const checked = isMultiSelected(sel);
    return (
      <div className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
        checked ? "bg-primary border-primary" : "border-muted-foreground/40 bg-background"
      }`}>
        {checked && <Check className="w-3 h-3 text-primary-foreground" strokeWidth={3} />}
      </div>
    );
  };

  const renderItem = (
    label: React.ReactNode,
    filter: WordFilter,
    multiSel: MultiSelection,
    extraProps?: { title?: string }
  ) => {
    if (multiMode) {
      const checked = isMultiSelected(multiSel);
      return (
        <button
          onClick={() => toggleMultiSelection(multiSel)}
          className={`flex items-center gap-1.5 rounded-lg h-8 text-sm px-2.5 font-semibold transition-colors ${
            checked ? "bg-primary/15 text-foreground" : "text-foreground/80 hover:bg-muted"
          }`}
          title={extraProps?.title}
        >
          {renderCheckbox(multiSel)}
          {label}
        </button>
      );
    }
    return (
      <Button
        size="sm"
        variant={isFilterActive(filter) ? "default" : "ghost"}
        onClick={() => handleSelect(filter)}
        className="rounded-lg justify-start text-left h-8 text-sm gap-1 px-2.5 font-semibold"
        title={extraProps?.title}
      >
        {label}
      </Button>
    );
  };

  return (
    <Popover modal={true} open={open} onOpenChange={(o) => { setOpen(o); if (!o) { setMultiMode(false); setMultiSelections([]); } }}>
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
          {/* Multi-select toggle + Alla */}
          <div className="flex items-center gap-2">
            {!multiMode && (
              <Button
                size="sm"
                variant={wordFilter.type === "all" ? "default" : "ghost"}
                onClick={() => handleSelect({ type: "all" })}
                className="rounded-lg justify-start text-left h-8 text-sm px-2 font-semibold"
              >
                ✨ {getAllLabel()}
              </Button>
            )}
            <Button
              size="sm"
              variant={multiMode ? "default" : "outline"}
              onClick={toggleMultiMode}
              className="rounded-lg h-8 text-sm px-2.5 font-semibold gap-1 ml-auto"
            >
              <ListChecks className="w-4 h-4" />
              {getMultiSelectLabel()}
            </Button>
          </div>

          {/* Ordklasser */}
          <p className="text-xs sm:text-sm font-bold text-foreground px-1 pt-3 pb-1 uppercase tracking-wider">
            {getWordClassSectionLabel()}
          </p>
          <div className="flex flex-wrap gap-1">
            {wordClassOptions
              .filter((wc) => {
                if (wc.key === "särskrivning") return language === "sv";
                if (wc.key === "open compound" || wc.key === "hyphenated compound" || wc.key === "closed compound") return language === "en";
                return true;
              })
              .map((wc) => {
                const filter: WordFilter = { type: "wordclass", wordClass: wc.key };
                const multiSel: MultiSelection = { kind: "wordclass", key: wc.key };
                return (
                  <span key={wc.key}>
                    {renderItem(
                      <span>{wc[language]}</span>,
                      filter,
                      multiSel,
                      { title: getWordClassDescription(wc.key, language) }
                    )}
                  </span>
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
                if (cat.key === "Särskrivningar") return language === "sv";
                if (cat.key === "OpenCompounds" || cat.key === "HyphenatedCompounds" || cat.key === "ClosedCompounds") return language === "en";
                return true;
              })
              .map((cat) => {
                const filter: WordFilter = { type: "category", categoryKey: cat.key };
                const multiSel: MultiSelection = { kind: "category", key: cat.key };
                return (
                  <span key={cat.key}>
                    {renderItem(
                      <><span>{cat.emoji}</span><span>{cat[language]}</span></>,
                      filter,
                      multiSel
                    )}
                  </span>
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
                    {!multiMode && parent.children.length > 1 && (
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
                      const multiSel: MultiSelection = { kind: "category", key: sub.key };
                      return (
                        <span key={sub.key}>
                          {renderItem(
                            <><span>{sub.emoji}</span><span>{sub[language]}</span></>,
                            filter,
                            multiSel
                          )}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {/* Multi-select start button */}
          {multiMode && (
            <div className="pt-3 border-t border-border/50">
              <Button
                onClick={handleMultiStart}
                disabled={multiSelections.length === 0}
                className="w-full rounded-lg h-10 text-base font-bold"
              >
                {getStartLabel()} ({multiSelections.length})
              </Button>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default WordFilterDropdown;
