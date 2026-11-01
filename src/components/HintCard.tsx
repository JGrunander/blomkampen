import {gameText} from '@/content/gameLocale';
import { partOfSpeechLabel } from "@/content/grammar";
import { motion } from "framer-motion";
import CharacterPortrait, {type PortraitId} from "./CharacterPortrait";
import { RotateCcw, Volume2 } from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { Button } from "./ui/button";
import HintLanguageSelector from "./HintLanguageSelector";
import type { HintLanguage } from "@/utils/hintLanguageHelper";
import { isAudioMuted } from "@/utils/audioMute";
import { speakText, cancelSpeech } from "@/utils/speechHelper";
import { thematicCategories } from "@/utils/wordClassHelper";

interface HintCardProps {
  partOfSpeech?: string;
  characterId?: PortraitId;
  lyricPrompt?: string;
  lyricSongTitle?: string;
  lyricLanguage?: import('@/content/validation').ContentLanguage;
  geoEntityId?: string;
  hint?: string;
  category?: string;
  language?: import('@/content/validation').ContentLanguage;
  hintLanguage?: HintLanguage;
  availableHintLanguages?: HintLanguage[];
  onHintLanguageChange?: (lang: HintLanguage) => void;
  onNewGame?: () => void;
  showHint?: boolean;
}

const HintCard = ({ 
  hint, partOfSpeech, geoEntityId, characterId, lyricPrompt, lyricSongTitle, lyricLanguage,
  category, 
  language = "sv", 
  hintLanguage, availableHintLanguages,
  onHintLanguageChange,
  onNewGame, 
  showHint = true,
}: HintCardProps) => {
  const keepCategoryOnOneLine = language === "sv" && category === "Högskoleprovet";
  const headerRef = useRef<HTMLDivElement>(null);
  const [portraitLayout, setPortraitLayout] = useState(false);
  const [categoryWrapped, setCategoryWrapped] = useState(false);
  const [muted, setMuted] = useState(isAudioMuted);
  const geoKind = geoEntityId?.startsWith('country:') ? 'country' : geoEntityId?.startsWith('capital:') || geoEntityId?.startsWith('city:') ? 'city' : null;
  const geoLabels = {
    sv: ['Land', 'Stad'], en: ['Country', 'City'], sr: ['Држава', 'Град'],
    de: ['Land', 'Stadt'], es: ['País', 'Ciudad'], fr: ['Pays', 'Ville'],
    'zh-Hans': ['国家', '城市'], ja: ['国', '都市'], ko: ['나라', '도시'],
  } as const;
  const classLabel = geoKind ? geoLabels[language][geoKind === 'country' ? 0 : 1] : partOfSpeech === 'proper-noun' && language === 'sv' ? 'Namn' : partOfSpeechLabel(partOfSpeech, language);

  useEffect(() => {
    const header = headerRef.current;
    if (!header || typeof ResizeObserver === "undefined") return;
    const portrait = window.matchMedia("(max-width: 767px) and (orientation: portrait)");
    let active = true;
    const measure = () => {
      if (!active) return;
      setPortraitLayout(portrait.matches);
      if (!portrait.matches) {
        setCategoryWrapped(false);
        header.style.removeProperty("--hint-item-gap");
        return;
      }
      // Measure text at its natural width, independent of wrapping and game zoom.
      const labels = Array.from(header.parentElement!.querySelectorAll<HTMLElement>(".hint-word-class > span, .hint-category-label > span"));
      const widths = labels.map(label => {
        const copy = label.cloneNode(true) as HTMLElement;
        copy.setAttribute("aria-hidden", "true");
        copy.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap;width:max-content;max-width:none;";
        label.parentElement!.appendChild(copy);
        const width = copy.offsetWidth;
        copy.remove();
        return width;
      });
      // Portrait actions share one column: audio never consumes top-row width.
      const actions = Array.from(header.querySelectorAll<HTMLElement>(".hint-card-actions > *"));
      const actionWidth = Math.max(0, ...actions.map(action => action.offsetWidth));
      const minimum = parseFloat(getComputedStyle(document.documentElement).fontSize) * .5;
      const labelWidth = widths.reduce((a, b) => a + b, 0);
      const gaps = Math.max(1, widths.length + (actions.length ? 1 : 0) - 1);
      const wrapped = !keepCategoryOnOneLine && labels.length > 1 && labelWidth + actionWidth + gaps * minimum > header.clientWidth;
      const gap = wrapped || keepCategoryOnOneLine ? minimum : Math.max(minimum, (header.clientWidth - labelWidth - actionWidth) / gaps);
      header.style.setProperty("--hint-item-gap", `${gap}px`);
      header.dataset.categoryWrapped = String(wrapped);
      setCategoryWrapped(wrapped);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    header.querySelectorAll(".hint-card-actions > *").forEach(el => observer.observe(el));
    portrait.addEventListener("change", measure);
    document.fonts?.ready.then(measure);
    measure();
    return () => {
      active = false;
      observer.disconnect();
      portrait.removeEventListener("change", measure);
    };
  }, [category, classLabel, language, muted, showHint, hint, onNewGame, keepCategoryOnOneLine]);

  useEffect(() => {
    const update = () => setMuted(isAudioMuted());
    window.addEventListener("storage", update);
    const interval = setInterval(update, 200);
    return () => {
      window.removeEventListener("storage", update);
      clearInterval(interval);
    };
  }, []);

  useEffect(() => () => cancelSpeech(), [hint, hintLanguage, language, showHint]);

  const handleSpeak = () => {
    if (!showHint || !hint) return;
    const categoryData = thematicCategories.find((item) =>
      category === item.key ||
      category?.includes(item.key) ||
      category?.includes(item.sv) ||
      category?.includes(item.en) ||
      category?.includes(item.sr)
    );
    const speechLanguage = hintLanguage ?? language;
    const categoryLabel = (categoryData?.[speechLanguage as "sv"|"en"|"sr"] ?? "")
      .replace(/^[^\p{L}\p{N}]+/u, "")
      .trim();
    const textToRead = categoryLabel ? `${categoryLabel}. ${hint}` : hint;
    speakText(textToRead, speechLanguage);
  };
  const getNewWordLabel = () => {
    if (language === "sv") return "Nytt ord";
    if (language === "en") return "New word";
    return gameText(language,"Nytt ord","New word","Нова реч");
  };


  const categoryControl = (
        <div data-single-line={keepCategoryOnOneLine || undefined} className={geoKind ? "hint-category-label flex items-center justify-center min-w-[min(8rem,100%)] flex-1" : "hint-category-label flex items-center justify-center min-w-0"}>
          {category && (
            <span className={geoKind ? "text-sm sm:text-base font-semibold text-foreground/80 text-center break-words" : "text-sm sm:text-base font-semibold text-foreground/80 truncate"}>
              {(() => {
                const cat = thematicCategories.find(c => c.key === category);
                return cat ? `${cat.emoji} ${cat[language as 'sv'|'en'|'sr']??category}` : category;
              })()}
            </span>
          )}
        </div>
  );
  const audioControl = (!muted && showHint && hint && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSpeak}
              className="hint-read-aloud group flex-shrink-0 h-8 sm:h-9 pl-1.5 pr-1.5 sm:pl-2 sm:pr-2 rounded-full bg-gradient-to-br from-sky-400 to-blue-500 text-white shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-1 border border-white/30 overflow-hidden"
              title={gameText(language, "Läs upp kategori och ledtråd", "Read category and hint aloud", "Прочитај категорију и наговештај")}
              aria-label={gameText(language, "Läs upp kategori och ledtråd", "Read category and hint aloud", "Прочитај категорију и наговештај")}
            >
              <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
              <span className="max-w-0 group-hover:max-w-[6rem] group-active:max-w-[6rem] overflow-hidden whitespace-nowrap text-xs sm:text-sm font-bold transition-all duration-200 opacity-0 group-hover:opacity-100 group-active:opacity-100">
                {gameText(language, "Läs upp", "Listen", "Слушај")}
              </span>
            </motion.button>
          ));
  const languageControl = (onHintLanguageChange && hintLanguage && (
            <div className="hint-language-control flex-shrink-0 pt-0.5 sm:pt-0">
              <HintLanguageSelector
                available={availableHintLanguages}
                hintLanguage={hintLanguage}
                uiLanguage={language}
                onHintLanguageChange={onHintLanguageChange}
              />
            </div>
          ));

  return (
    <motion.div
      className="game-hint-card bg-info/15 border-2 border-info/40 rounded-xl py-1 sm:py-1.5 pl-2 pr-1 sm:pl-3 sm:pr-1.5 max-w-2xl mx-2 shadow-sm"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.3 }}
    >
      <div ref={headerRef} className={geoKind ? "hint-card-header flex flex-wrap items-center justify-between mb-0.5 w-full gap-x-2 gap-y-1" : "hint-card-header grid grid-cols-[auto_1fr_auto] items-center mb-0.5 w-full gap-2"}>
        <div className="hint-card-meta contents">
        {/* Left: word class */}
        <div className="hint-word-class flex items-center justify-start min-w-0 pl-1 sm:pl-1.5">
          {showHint && classLabel && (
            <span className="text-xs sm:text-sm font-bold text-foreground uppercase tracking-wide whitespace-nowrap">
              ({classLabel})
            </span>
          )}
        </div>

        {/* Center: category, centered between word class and right controls */}
        {!(portraitLayout && categoryWrapped) && categoryControl}

        </div>

        {/* Right: Audio read-aloud + Nytt ord button */}
        <div className="hint-card-actions flex items-center justify-end gap-1.5 sm:gap-2">
          {!portraitLayout && audioControl}
          {onNewGame && (
            <motion.div className="hint-new-word" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="ghost"
                size="sm"
                onClick={onNewGame}
                className="h-10 sm:h-11 px-3.5 rounded-full border border-teal-400/50 gap-1.5 transition-all duration-200"
                style={{ background: 'linear-gradient(to right, #5BC0BE, #3A9E9B)' }}
                onMouseEnter={e => e.currentTarget.style.background = 'linear-gradient(to right, #4aafad, #2f8d8a)'}
                onMouseLeave={e => e.currentTarget.style.background = 'linear-gradient(to right, #5BC0BE, #3A9E9B)'}
              >
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-400 flex items-center justify-center flex-shrink-0 shadow-sm">
                  <RotateCcw className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-white" strokeWidth={3} />
                </div>
                <span className="font-extrabold text-white text-xs sm:text-sm">{getNewWordLabel()}</span>
              </Button>
            </motion.div>
          )}
        </div>
      </div>
      {portraitLayout && (
        <div className="hint-portrait-toolbar">
          {categoryWrapped && categoryControl}
          {showHint && hint && languageControl}
          {audioControl}
        </div>
      )}
      {lyricPrompt && (
        <section data-testid="nursery-lyric-context" lang={lyricLanguage??language}
          className="mb-2 rounded-xl border border-amber-300/40 bg-amber-50/90 px-3 py-2 text-center text-foreground">
          {lyricSongTitle && <p className="mb-1 text-xs font-semibold opacity-75">{lyricSongTitle}</p>}
          <p data-testid="nursery-missing-line" className="whitespace-pre-wrap break-words text-base font-bold leading-relaxed sm:text-lg">{lyricPrompt}</p>
        </section>
      )}
      {characterId && (
        <div className="flex justify-center px-2 pb-1.5" data-testid="character-picture-question"
             role="img" aria-label={gameText(language,"Illustration av en karaktär. Vem är det?","Illustration of a character. Who is it?","Илустрација лика. Ко је то?")}>
          <CharacterPortrait characterId={characterId} className="h-auto max-h-[132px] w-full max-w-[170px] rounded-xl shadow-sm sm:max-h-[158px]" />
        </div>
      )}
      {showHint && hint && (
        <div className="hint-card-body flex flex-wrap items-start sm:items-center justify-center gap-2 sm:gap-3 px-1 sm:px-2">
          {!portraitLayout && languageControl}
          <p
            className="text-foreground font-medium text-base sm:text-lg leading-snug text-center text-balance whitespace-pre-line break-words hyphens-auto min-w-0"
            lang={hintLanguage || language}
          >
            {hint}
          </p>
        </div>
      )}
    </motion.div>
  );
};

export default HintCard;




