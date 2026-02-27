import { useState, useEffect, useRef } from "react";
import { ChevronDown, Check } from "lucide-react";
import { Button } from "./ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import {
  type WordFilter,
  getFilterLabel,
  getMultiFilterDetails,
  getClassCategoryTitle,
  thematicCategories,
  parentCategories,
  specialSectionCategories,
  wordClassOptions,
  getWordClassDescription,
} from "@/utils/wordClassHelper";

interface WordFilterDropdownProps {
  language: "sv" | "en" | "sr";
  wordFilter: WordFilter;
  onWordFilterChange: (filter: WordFilter) => void;
  toddlerInputMode?: "drag" | "keyboard" | null;
  onToddlerInputModeChange?: (mode: "drag" | "keyboard") => void;
}

type SelectionItem = { kind: "wordclass"; key: string } | { kind: "category"; key: string };

const WordFilterDropdown = ({ language, wordFilter, onWordFilterChange, toddlerInputMode, onToddlerInputModeChange }: WordFilterDropdownProps) => {
  const [open, setOpen] = useState(false);
  const [expandedParents, setExpandedParents] = useState<Set<string>>(new Set());
  const [multiMode, setMultiMode] = useState(false);
  const [multiSelections, setMultiSelections] = useState<SelectionItem[]>([]);
  const [blinkToggle, setBlinkToggle] = useState(false);
  const blinkTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Check if current filter is a special section category (Babblarna/Teckenspråk)
  const isSpecialCategoryActive = wordFilter.type === "category" && 
    ["Babblarna", "Teckenspråk Vanliga", "Teckenspråk Alfabet", "TemaSkola", "PassarAlder1-3"].includes(wordFilter.categoryKey);

  const showInputToggle = isSpecialCategoryActive && onToddlerInputModeChange;

  const getAllLabel = () => language === "sv" ? "Alla" : language === "en" ? "All" : "Све";
  const getWordClassSectionLabel = () => language === "sv" ? "Ordklasser" : language === "en" ? "Word classes" : "Врсте речи";
  const getCategorySectionLabel = () => language === "sv" ? "Kategorier" : language === "en" ? "Categories" : "Категорије";
  const getPopCultureLabel = () => language === "sv" ? "Populärkultur & Världen" : language === "en" ? "Pop culture & World" : "Поп култура и Свет";
  const getMultiLabel = () => language === "sv" ? "Välj flera" : language === "en" ? "Select multiple" : "Изабери више";
  const getStartLabel = () => language === "sv" ? "Starta!" : language === "en" ? "Start!" : "Почни!";

  const isFilterActive = (f: WordFilter) => {
    if (f.type === "all" && wordFilter.type === "all") return true;
    if (f.type === "wordclass" && wordFilter.type === "wordclass") return f.wordClass === wordFilter.wordClass;
    if (f.type === "category" && wordFilter.type === "category") return f.categoryKey === wordFilter.categoryKey;
    return false;
  };

  const isMultiSelected = (item: SelectionItem) => {
    return multiSelections.some(s => s.kind === item.kind && s.key === item.key);
  };

  const toggleMultiItem = (item: SelectionItem) => {
    setMultiSelections(prev => {
      const exists = prev.some(s => s.kind === item.kind && s.key === item.key);
      if (exists) return prev.filter(s => !(s.kind === item.kind && s.key === item.key));
      return [...prev, item];
    });
  };

  const startBlink = () => {
    if (blinkTimerRef.current) clearTimeout(blinkTimerRef.current);
    setBlinkToggle(true);
    blinkTimerRef.current = setTimeout(() => setBlinkToggle(false), 30000);
  };

  useEffect(() => {
    return () => { if (blinkTimerRef.current) clearTimeout(blinkTimerRef.current); };
  }, []);

  const handleSelect = (filter: WordFilter) => {
    onWordFilterChange(filter);
    // Start blink if selecting a special category
    const specialKeys = ["Babblarna", "Teckenspråk Vanliga", "Teckenspråk Alfabet", "TemaSkola", "PassarAlder1-3"];
    if (filter.type === "category" && specialKeys.includes(filter.categoryKey)) {
      startBlink();
    }
    setOpen(false);
  };

  const handleMultiStart = () => {
    if (multiSelections.length === 0) {
      onWordFilterChange({ type: "all" });
    } else if (multiSelections.length === 1) {
      const s = multiSelections[0];
      onWordFilterChange(s.kind === "wordclass" ? { type: "wordclass", wordClass: s.key as any } : { type: "category", categoryKey: s.key });
    } else {
      const selections = multiSelections.map(s =>
        s.kind === "wordclass" ? { type: "wordclass" as const, wordClass: s.key as any } : { type: "category" as const, categoryKey: s.key }
      );
      onWordFilterChange({ type: "multi", selections });
    }
    setOpen(false);
    setMultiMode(false);
    setMultiSelections([]);
  };

  const toggleParent = (key: string) => {
    setExpandedParents(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (!newOpen) {
      setMultiMode(false);
      setMultiSelections([]);
    }
  };

  const renderCheckbox = (item: SelectionItem) => {
    const checked = isMultiSelected(item);
    return (
      <span
        className={`inline-flex items-center justify-center w-4 h-4 rounded border transition-colors ${checked ? 'bg-primary border-primary text-primary-foreground' : 'border-border bg-background'}`}
      >
        {checked && <Check className="w-3 h-3" />}
      </span>
    );
  };

  const renderItem = (
    label: React.ReactNode,
    item: SelectionItem,
    filter: WordFilter,
    extra?: { title?: string }
  ) => {
    if (multiMode) {
      return (
        <Button
          key={item.key}
          size="sm"
          variant={isMultiSelected(item) ? "default" : "ghost"}
          onClick={() => toggleMultiItem(item)}
          className="rounded-lg justify-start text-left h-8 text-sm gap-1 px-2.5 font-semibold"
          title={extra?.title}
        >
          {renderCheckbox(item)}
          {label}
        </Button>
      );
    }
    return (
      <Button
        key={item.key}
        size="sm"
        variant={isFilterActive(filter) ? "default" : "ghost"}
        onClick={() => handleSelect(filter)}
        className="rounded-lg justify-start text-left h-8 text-sm gap-1 px-2.5 font-semibold"
        title={extra?.title}
      >
        {label}
      </Button>
    );
  };

  return (
    <Popover modal={true} open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <button
          className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-foreground/90 bg-muted/70 hover:bg-muted/90 px-3 py-1.5 sm:py-2 rounded-full cursor-pointer border border-border/60 whitespace-nowrap transition-colors shadow-sm"
          title={wordFilter.type === "multi" ? getMultiFilterDetails(wordFilter, language).join("\n") : undefined}
        >
          <span className="text-muted-foreground font-bold">{getClassCategoryTitle(language)}:</span>
          <span className="font-bold text-foreground">{getFilterLabel(wordFilter, language)}</span>
          <ChevronDown className="w-3.5 h-3.5 text-muted-foreground/70" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[96vw] sm:w-[680px] p-4 rounded-xl z-[9999] bg-background border-2 border-info/30 shadow-lg"
        align="center"
        side="bottom"
        sideOffset={4}
      >
        <div className="max-h-[75vh] overflow-y-auto space-y-2">
          {/* Toggle multi-mode + Alla + Starta */}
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
            {multiMode && (
              <Button
                size="sm"
                onClick={handleMultiStart}
                className="rounded-lg h-8 text-sm px-4 font-bold bg-purple-500 hover:bg-purple-600 text-white"
                disabled={multiSelections.length === 0}
              >
                🚀 {getStartLabel()} ({multiSelections.length})
              </Button>
            )}
            <Button
              size="sm"
              variant={multiMode ? "default" : "outline"}
              onClick={() => {
                setMultiMode(!multiMode);
                setMultiSelections([]);
              }}
              className="rounded-lg h-8 text-sm px-3 font-semibold ml-auto"
            >
              {multiMode ? "✕" : "☑️"} {getMultiLabel()}
            </Button>
          </div>

          {/* Ordklasser */}
          <p className="text-xs sm:text-sm font-bold text-purple-600 px-1 pt-3 pb-1 uppercase tracking-wider">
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
                const item: SelectionItem = { kind: "wordclass", key: wc.key };
                return renderItem(
                  <span>{wc[language]}</span>,
                  item,
                  filter,
                  { title: getWordClassDescription(wc.key, language) }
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
                const item: SelectionItem = { kind: "category", key: cat.key };
                return renderItem(
                  <><span>{cat.emoji}</span><span>{cat[language]}</span></>,
                  item,
                  filter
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
                    {multiMode && parent.children.length > 1 && (() => {
                      const allSelected = parent.children.every(sub => isMultiSelected({ kind: "category", key: sub.key }));
                      const selectAllLabel = language === "sv" ? "Välj alla" : language === "en" ? "Select all" : "Изабери све";
                      return (
                        <Button
                          size="sm"
                          variant={allSelected ? "default" : "outline"}
                          onClick={() => {
                            if (allSelected) {
                              setMultiSelections(prev => prev.filter(s => !parent.children.some(sub => s.kind === "category" && s.key === sub.key)));
                            } else {
                              setMultiSelections(prev => {
                                const newItems = parent.children
                                  .filter(sub => !prev.some(s => s.kind === "category" && s.key === sub.key))
                                  .map(sub => ({ kind: "category" as const, key: sub.key }));
                                return [...prev, ...newItems];
                              });
                            }
                          }}
                          className="rounded-lg justify-start text-left h-8 text-sm gap-1 px-2.5 font-semibold"
                        >
                          <span>☑️</span>
                          <span>{selectAllLabel}</span>
                        </Button>
                      );
                    })()}
                    {parent.children.map((sub) => {
                      const filter: WordFilter = { type: "category", categoryKey: sub.key };
                      const item: SelectionItem = { kind: "category", key: sub.key };
                      return renderItem(
                        <><span>{sub.emoji}</span><span>{sub[language]}</span></>,
                        item,
                        filter
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {/* Special sections at bottom: Barn 1-3 år, Tema Skola */}
          <div className={`border-t border-border/40 pt-2 mt-2 ${wordFilter.type === "all" && !multiMode ? "opacity-50" : ""}`}>
            {wordFilter.type === "all" && !multiMode && (
              <p className="text-xs text-muted-foreground italic px-1 pb-1">
                {language === "sv" ? "⬇️ Ingår inte i \"Alla\" – välj separat" : language === "en" ? "⬇️ Not included in \"All\" – select separately" : "⬇️ Није укључено у \"Све\" – изаберите посебно"}
              </p>
            )}
            {specialSectionCategories.map((section) => {
              const hasMultipleChildren = section.children.length > 1;
              const isExpanded = expandedParents.has(section.key);
              return (
                <div key={section.key}>
                  <p className="text-xs sm:text-sm font-bold text-foreground px-1 pt-3 pb-1 uppercase tracking-wider">
                    {section.emoji} {section[language]}
                  </p>
                  {hasMultipleChildren ? (
                    <>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => toggleParent(section.key)}
                        className="rounded-lg justify-start text-left h-8 text-sm gap-1.5 px-2.5 font-semibold"
                      >
                        <span>🤟</span>
                        <span>{language === "sv" ? "Teckenspråk" : language === "en" ? "Sign Language" : "Знаковни језик"}</span>
                        <ChevronDown className={`w-3 h-3 text-muted-foreground transition-transform ${isExpanded ? '' : '-rotate-90'}`} />
                      </Button>
                      {isExpanded && (
                        <div className="flex flex-wrap gap-1 pl-4 pt-1">
                          {!multiMode && (
                            <Button
                              size="sm"
                              variant={isFilterActive({ type: "category", categoryKey: section.key }) ? "default" : "ghost"}
                              onClick={() => handleSelect({ type: "category", categoryKey: section.key })}
                              className="rounded-lg justify-start text-left h-8 text-sm gap-1 px-2.5 font-semibold"
                            >
                              <span>✨</span>
                              <span>{getAllLabel()}</span>
                            </Button>
                          )}
                          {section.children.map((sub) => {
                            const filter: WordFilter = { type: "category", categoryKey: sub.key };
                            const item: SelectionItem = { kind: "category", key: sub.key };
                            return renderItem(
                              <><span>{sub.emoji}</span><span>{sub[language]}</span></>,
                              item,
                              filter
                            );
                          })}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex flex-wrap gap-1 pl-1">
                      {section.children.map((sub) => {
                        const filter: WordFilter = { type: "category", categoryKey: sub.key };
                        const item: SelectionItem = { kind: "category", key: sub.key };
                        return renderItem(
                          <><span>{sub.emoji}</span><span>{sub[language]}</span></>,
                          item,
                          filter
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Input mode toggle for Babblarna/Teckenspråk */}
          {showInputToggle && (
            <div className={`border-t border-border/40 pt-3 mt-2 ${blinkToggle ? "animate-[pulse_1s_ease-in-out_infinite]" : ""}`}>
              <p className="text-xs sm:text-sm font-bold text-foreground px-1 pb-2 uppercase tracking-wider">
                {language === "sv" ? "🎮 Välj inmatningsläge" : language === "en" ? "🎮 Choose input mode" : "🎮 Изабери начин уноса"}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => { onToddlerInputModeChange!("keyboard"); setOpen(false); }}
                  className={`flex-1 rounded-xl px-3 py-2.5 text-center transition-all text-sm font-bold ${
                    toddlerInputMode === "keyboard"
                      ? "bg-gradient-to-r from-purple-400 to-purple-300 text-white shadow-md shadow-purple-200/50"
                      : "bg-purple-50 border-2 border-purple-200 hover:border-purple-300 hover:bg-purple-100/60 text-purple-600"
                  }`}
                >
                  <span className="text-lg">⌨️</span>
                  <p className="text-xs mt-0.5">
                    {language === "sv" ? "Tangentbord" : language === "en" ? "Keyboard" : "Тастатура"}
                  </p>
                </button>
                <button
                  onClick={() => { onToddlerInputModeChange!("drag"); setOpen(false); }}
                  className={`flex-1 rounded-xl px-3 py-2.5 text-center transition-all text-sm font-bold ${
                    toddlerInputMode === "drag"
                      ? "bg-gradient-to-r from-purple-400 to-purple-300 text-white shadow-md shadow-purple-200/50"
                      : "bg-purple-50 border-2 border-purple-200 hover:border-purple-300 hover:bg-purple-100/60 text-purple-600"
                  }`}
                >
                  <span className="text-lg">✋</span>
                  <p className="text-xs mt-0.5">
                    {language === "sv" ? "Dra & Släpp" : language === "en" ? "Drag & Drop" : "Превуци"}
                  </p>
                </button>
              </div>
            </div>
          )}

        </div>
      </PopoverContent>
    </Popover>
  );
};

export default WordFilterDropdown;
