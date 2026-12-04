import categoryIndex from '@/content/category-index.json';
import {gameText} from '@/content/gameLocale';
import {isContentLanguage} from '@/content/languages';
import type { Language } from "@/components/LanguageSelector";
import { extractCategoryName } from "./wordClassHelper";

export const alphabetFor = (language: Language): string => ({
  // Š and Ž belong to the extended Finnish alphabet. The remaining letters
  // keep reviewed foreign place names (for example Chișinău and Brasília)
  // fully playable instead of silently stripping their spelling.
  fi: "ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖŠŽĂȘÉÍ",
  // Keep reviewed foreign place and landmark spellings, including Romanian letters, playable.
  da: "ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅÉÖŒ",
  nb: "ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅÉÖŒĂȘÍ",
  sv: "ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖÉ",
  en: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  fr: "ABCDEFGHIJKLMNOPQRSTUVWXYZÀÂÆÇÉÈÊËÎÏÔŒÙÛÜŸ",
  de: "ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜẞ",
  es: "ABCDEFGHIJKLMNÑOPQRSTUVWXYZÁÉÍÓÚÜ",
  ja: "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんがぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽぁぃぅぇぉゃゅょっゔーアイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲンガギグゲゴザジズゼゾダヂヅデドバビブベボパピプペポァィゥェォャュョッヴヮゎ",
  "zh-Hans": "",
  ko: "",
  sr: "АБВГДЂЕЖЗИЈКЛЉМНЊОПРСТЋУФХЦЧЏШ",
})[language];

export function exerciseInputLanguage(word: { word: string; category: string; inputAlphabetId?:string }, uiLanguage: Language): Language {
  if(isContentLanguage(word.inputAlphabetId??null)) return word.inputAlphabetId as Language;
  const category = extractCategoryName(word.category);
  if (category === "Teckenspråk Vanliga" || category === "Teckenspråk Alfabet") return "sv";
  if (category === "Babblarna" && /[A-ZÅÄÖÉ]/u.test(word.word)) return "sv";
  return uiLanguage;
}

export const isGeographyFilterKey = (key: string): boolean =>
  ["Länder", "Skandinavien", "Europa", "Asien", "Afrika", "Nordamerika", "Sydamerika", "Oceanien"].includes(key.startsWith('id:') ? categoryIndex.find(c=>c.id===key.slice(3))?.filterKey??key : key);

export function emptyWord(language: Language, difficulty: "easy" | "hard") {
  const texts = {
    sv: { hint: "Inga ord för det här valet. Byt kategori eller svårighetsgrad.", category: "Inga ord" },
    en: { hint: "No words for this selection. Change the category or difficulty.", category: "No words" },
    sr: { hint: "Нема речи за овај избор. Промени категорију или тежину.", category: "Нема речи" },
  };
  return { word: '', ...(language==='sv'||language==='en'||language==='sr'?texts[language]:{hint:gameText(language,'','No words for this selection. Change the category or difficulty.',''),category:gameText(language,'','No words','')}), difficulty };
}
/** Swedish letter guessing uses E for both E and É; exact whole-word spelling stays separate. */
export function guessLetters(letter:string,language:string):string[]{
  return language==='sv'&&(letter==='E'||letter==='É')?['E','É']:[letter];
}


