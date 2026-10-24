import {publishedCatalog} from "@/content/runtime";
import type { WordData } from "@/data/swedishWords";
import {exerciseHint} from "@/content/exercises";

export type HintLanguage = "sv" | "en" | "sr";
type Result = { hint: string; vagueHint?: string; category: string; translationAvailable: boolean };

export function getHintInLanguage(currentWord: WordData, sourceLanguage: HintLanguage, targetLanguage: HintLanguage): Result {
  if (sourceLanguage === targetLanguage) return { ...currentWord, translationAvailable: true };
  if(currentWord.entryId){
    const source=publishedCatalog.entries.find(e=>e.entryId===currentWord.entryId);
    if(source){
      const hint=exerciseHint(publishedCatalog,source,targetLanguage);
      if(hint)return {...hint,category:publishedCatalog.categories.find(c=>c.id===source.categoryIds[0])?.labels[targetLanguage]??'',translationAvailable:true};
    }
  }
  const text = {
    sv: "Översättning saknas för denna övning. Välj ordets språk för ledtråden.",
    en: "This exercise has no reviewed translation. Select the word language for its hint.",
    sr: "За ову вежбу нема провереног превода. За наговештај изабери језик речи.",
  }[targetLanguage];
  return { hint: text, vagueHint: text, category: "", translationAvailable: false };
}
