import SpeechSpeedControl from "./SpeechSpeedControl";
import type {IcelandicLanguageChoice} from './LanguageFlagSelector';
import './HintCard.css';
import CategoryLabel from './CategoryLabel';
import ClueCategoryIllustration, { clueCategoryIllustration } from './ClueCategoryIllustration';
import {characterQuestionLabels} from '@/content/characterQuestionLabels';
import {gameText} from '@/content/gameLocale';
import { partOfSpeechLabel } from "@/content/grammar";
import { motion } from "framer-motion";
import CharacterPortrait, {type PortraitId} from "./CharacterPortrait";
import { RotateCcw, Volume2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "./ui/button";
import HintLanguageSelector from "./HintLanguageSelector";
import type { HintLanguage } from "@/utils/hintLanguageHelper";
import { isAudioMuted } from "@/utils/audioMute";
import { speakText, cancelSpeech } from "@/utils/speechHelper";
import { thematicCategories } from "@/utils/wordClassHelper";
import { spokenCategory, spokenClueParts } from "@/utils/spokenClue";
import { useSystemReducedMotion } from '@/hooks/useSystemReducedMotion';

const clueLabels = {
  sv: ["Hör", "Hör ledtråden"], en: ["Listen", "Listen to the clue"],
  fi: ["Kuuntele", "Kuuntele vihje"], nb: ["Hør", "Hør ledetråden"],
  da: ["Hør", "Hør ledetråden"], de: ["Anhören", "Hinweis anhören"],
  es: ["Escucha", "Escucha la pista"], fr: ["Écoute", "Écoute l’indice"],
  sr: ["Слушај", "Слушај траг"], "zh-Hans": ["听", "听提示"],
  ja: ["聞く", "ヒントを聞く"], ko: ["듣기", "힌트 듣기"],
} as const;

interface HintCardProps {
  partOfSpeech?: string;
  characterId?: PortraitId;
  lyricPrompt?: string;
  lyricSongTitle?: string;
  lyricLanguage?: import('@/content/validation').ContentLanguage;
  geoEntityId?: string;
  hint?: string;
  category?: string;
  categoryId?: string;
  language?: import('@/content/validation').ContentLanguage;
  /** The buttons follow the menu language. */
  uiLanguage?: import('@/content/validation').ContentLanguage;
  hintLanguage?: HintLanguage;
  icelandic?: IcelandicLanguageChoice;
  availableHintLanguages?: HintLanguage[];
  onHintLanguageChange?: (lang: HintLanguage) => void;
  onNewGame?: () => void;
  canUndoNewWord?: boolean;
  showHint?: boolean;
  hideWordClass?: boolean;
  compactLandscape?: boolean;
}

const HintCard = ({ 
  hint, partOfSpeech, geoEntityId, characterId, lyricPrompt, lyricSongTitle, lyricLanguage,
  category, categoryId,
  language = "sv",
  uiLanguage = language,
  hintLanguage, availableHintLanguages, icelandic,
  onHintLanguageChange,
  onNewGame, canUndoNewWord = false, 
  showHint = true,
  hideWordClass = false,
  compactLandscape = false,
}: HintCardProps) => {
  const reduceMotion = useSystemReducedMotion();
  const [portraitLayout, setPortraitLayout] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia("(max-width: 767px) and (orientation: portrait)").matches
      : false
  );
  const [muted, setMuted] = useState(isAudioMuted);
  const geoKind = geoEntityId?.startsWith('country:') ? 'country' : geoEntityId?.startsWith('capital:') || geoEntityId?.startsWith('city:') ? 'city' : null;
  const geoLabels = {
    fi: ['Maa', 'Kaupunki'], nb: ['Land', 'By'], da: ['Land', 'By'], sv: ['Land', 'Stad'], en: ['Country', 'City'], sr: ['Држава', 'Град'],
    de: ['Land', 'Stadt'], es: ['País', 'Ciudad'], fr: ['Pays', 'Ville'],
    'zh-Hans': ['国家', '城市'], ja: ['国', '都市'], ko: ['나라', '도시'],
  } as const;
  const classLabel = geoKind ? geoLabels[language][geoKind === 'country' ? 0 : 1] : partOfSpeech === 'proper-noun' && language === 'sv' ? 'Namn' : partOfSpeechLabel(partOfSpeech, language);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const portrait = window.matchMedia("(max-width: 767px) and (orientation: portrait)");
    const update = () => setPortraitLayout(portrait.matches);
    update();
    portrait.addEventListener("change", update);
    return () => portrait.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const update = () => setMuted(isAudioMuted());
    window.addEventListener("storage", update);
    const interval = setInterval(update, 200);
    return () => {
      window.removeEventListener("storage", update);
      clearInterval(interval);
    };
  }, []);

  useEffect(() => () => cancelSpeech(), [hint, hintLanguage, icelandic?.selected, language, showHint]);

  const handleSpeak = () => {
    if (!showHint || !hint) return;
    const categoryData = thematicCategories.find((item) =>
      category === item.key ||
      category?.includes(item.key) ||
      category?.includes(item.sv) ||
      category?.includes(item.en) ||
      category?.includes(item.sr)
    );
    const speechLanguage = icelandic?.selected ? 'is' : (hintLanguage ?? language);
    const categoryLabel = spokenCategory(categoryData?.[speechLanguage as "sv"|"en"|"sr"] ?? "");
    const textToRead = categoryLabel ? `${categoryLabel}. ${hint}` : hint;
    // The recordings are one for the category and one for each part of the clue; the device voice reads the text itself.
    if (speechLanguage === "sv" || speechLanguage === "en") speakText(textToRead, speechLanguage, {
      category: Boolean(categoryLabel),
      recorded: [...(categoryLabel ? [{ text: categoryLabel, language: speechLanguage }] : []), ...spokenClueParts(hint, speechLanguage, language)],
    });
    else speakText(textToRead, speechLanguage);
  };
  const getNewWordLabel = () => {
    if (canUndoNewWord) return "↶ " + gameText(uiLanguage, "Ångra", "Undo", "Поништи");
    if (uiLanguage === "sv") return "Nytt ord";
    if (uiLanguage === "en") return "New word";
    return gameText(uiLanguage,"Nytt ord","New word","Нова реч");
  };


  const illustration = clueCategoryIllustration(categoryId);
  const categoryControl = (
        <span className={geoKind ? "hint-category-label flex items-center justify-center min-w-[min(8rem,100%)] flex-1" : "hint-category-label flex items-center justify-center min-w-0"}>
          {category && (
            <span className={geoKind ? "text-sm sm:text-base font-semibold text-foreground/80 text-center break-words" : "text-sm sm:text-base font-semibold text-foreground/80 truncate"}
              style={{ color: "#176d69", fontWeight: 800 }}
            >
              {(() => {
                const cat = thematicCategories.find(c => c.key === category);
                const label = cat ? `${cat.emoji} ${cat[language as 'sv'|'en'|'sr']??category}` : category;
                return illustration ? (
                  <><ClueCategoryIllustration illustration={illustration} />{'\u00a0'}{label.replace(/^[^\p{L}\p{N}]+/u, '').trim()}</>
                ) : <CategoryLabel categoryKey={cat?.key} label={label} />;
              })()}
            </span>
          )}
        </span>
  );
  const audioControl = (!muted && showHint && hint && (<>
            <motion.button
              whileHover={reduceMotion ? undefined : { scale: 1.05 }}
              whileTap={reduceMotion ? undefined : { scale: 0.95 }}
              onClick={handleSpeak}
              lang={uiLanguage}
              style={{ width: "auto", flexBasis: "auto", paddingInline: ".55rem", gap: ".25rem" }}
              className="hint-read-aloud group flex-shrink-0 h-8 sm:h-9 pl-1.5 pr-1.5 sm:pl-2 sm:pr-2 rounded-full bg-gradient-to-br from-sky-700 to-blue-700 text-white shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-1 border border-white/30 overflow-hidden"
              title={clueLabels[uiLanguage][1]}
              aria-label={clueLabels[uiLanguage][1]}
            >
              <Volume2 aria-hidden="true" className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
              <span style={{ display: "inline" }} className="whitespace-nowrap text-xs sm:text-sm font-bold">
                {clueLabels[uiLanguage][0]}
              </span>
            </motion.button>
            <SpeechSpeedControl language={uiLanguage} taskKey={hint} />
          </>));
  const languageControl = (onHintLanguageChange && hintLanguage && (
            <div className="hint-language-control flex-shrink-0 pt-0.5 sm:pt-0">
              <HintLanguageSelector
                icelandic={icelandic}
                available={availableHintLanguages}
                hintLanguage={hintLanguage}
                uiLanguage={uiLanguage}
                onHintLanguageChange={onHintLanguageChange}
              />
            </div>
          ));

  return (
    <motion.div
      data-clue-design="3c" className="game-hint-card bg-info/15 border-2 border-info/40 rounded-xl py-1 sm:py-1.5 pl-2 pr-1 sm:pl-3 sm:pr-1.5 max-w-2xl mx-2 shadow-sm"
      initial={reduceMotion ? false : { opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={reduceMotion ? { duration: 0 } : { delay: 0.3 }}
    >
      {(onNewGame || (showHint && !hideWordClass && classLabel) || (!portraitLayout && !compactLandscape && showHint && hint)) && (
      <div className={geoKind ? "hint-card-header flex flex-wrap items-center justify-between mb-0.5 w-full gap-x-2 gap-y-1" : "hint-card-header grid grid-cols-[auto_1fr_auto] items-center mb-0.5 w-full gap-2"}>
        <div className="hint-card-meta contents">
        {/* Left: word class */}
        <div className="hint-word-class flex items-center justify-start min-w-0 pl-1 sm:pl-1.5">
          {showHint && !hideWordClass && classLabel && (
            <span className="text-xs sm:text-sm font-bold text-foreground whitespace-nowrap">
              {classLabel}
            </span>
          )}
        </div>


        </div>



        {/* New word stays separate from the clue replay. */}
        {onNewGame && <div className="hint-card-actions flex items-center justify-end gap-1.5 sm:gap-2">
          {onNewGame && (
            <motion.div className="hint-new-word" whileHover={reduceMotion ? undefined : { scale: 1.05 }} whileTap={reduceMotion ? undefined : { scale: 0.95 }}>
              <Button
                variant="ghost"
                size="sm"
                onClick={onNewGame}
                className="h-10 sm:h-11 px-3.5 round-graphite rounded-full border border-transparent gap-1.5 transition-all duration-200"
              >
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-400 flex items-center justify-center flex-shrink-0 shadow-sm">
                  <RotateCcw className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-white" strokeWidth={3} />
                </div>
                <span className="font-extrabold text-white text-xs sm:text-sm">{getNewWordLabel()}</span>
              </Button>
            </motion.div>
          )}
        </div>}
        {!portraitLayout && showHint && hint && languageControl}
      </div>
      )}
      {portraitLayout && (
        <div className="hint-portrait-toolbar">
          {showHint && hint && languageControl}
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
             role="img" aria-label={characterQuestionLabels[hintLanguage ?? language]}>
          <CharacterPortrait characterId={characterId} className="h-auto max-h-[132px] w-full max-w-[170px] rounded-xl shadow-sm sm:max-h-[158px]" />
        </div>
      )}
      {(category || (showHint && hint)) && (
        <div className="hint-card-body flex flex-wrap items-start sm:items-center justify-center gap-2 sm:gap-3 px-1 sm:px-2">
          <p
            className="text-foreground font-medium text-base sm:text-lg leading-snug text-center text-balance whitespace-pre-line break-words hyphens-auto min-w-0"
            lang={icelandic?.selected ? 'is' : (hintLanguage || language)}
          >
            {category && (
              <span className="hint-category-prefix">
                {categoryControl}
                {showHint && hint && (
                  <span
                    aria-hidden="true"
                    className="mx-[0.42em] inline-block h-[0.85em] border-s border-[#b8c2c2] align-[-0.06em]"
                  />
                )}
              </span>
            )}
            {category && showHint && hint && " "}
            {showHint && hint && <span className="hint-clue-text" lang={icelandic?.selected ? 'is' : (hintLanguage || language)}>{hint}</span>}
            {audioControl && <> {audioControl}</>}
          </p>
        </div>
      )}
    </motion.div>
  );
};

export default HintCard;










