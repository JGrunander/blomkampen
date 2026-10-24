import {publishedCatalog} from "@/content/runtime";
import type { WordData } from "@/data/swedishWords";
import { legacyTranslationLinks } from "@/data/legacyTranslationLinks";

export type HintLanguage = "sv" | "en" | "sr";
type Result = { hint: string; vagueHint?: string; category: string; translationAvailable: boolean };

export function getHintInLanguage(currentWord: WordData, sourceLanguage: HintLanguage, targetLanguage: HintLanguage): Result {
  if (sourceLanguage === targetLanguage) return { ...currentWord, translationAvailable: true };
  if(currentWord.entryId){
    const source=publishedCatalog.entries.find(e=>e.entryId===currentWord.entryId);
    if(source){
      const targets=publishedCatalog.entries.filter(e=>e.language===targetLanguage&&e.conceptId===source.conceptId);
      const sameLevel=targets.filter(e=>e.difficulty===source.difficulty);
      const target=sameLevel.length===1?sameLevel[0]:targets.length===1?targets[0]:null;
      if(target)return {hint:target.hint,vagueHint:target.vagueHint,category:publishedCatalog.categories.find(c=>c.id===target.categoryIds[0])?.labels[targetLanguage]??target.categoryLabel??'',translationAvailable:true};
    }
  }
  const link = legacyTranslationLinks.find(group => group.members.some(member =>
    member.language === sourceLanguage && member.selectors.some(selector =>
      selector.word === currentWord.word && selector.category === currentWord.category &&
      selector.difficulty === currentWord.difficulty && selector.hint === currentWord.hint
    )
  ));
  const target = link?.members.find(member => member.language === targetLanguage)?.selectors[0];
  if (target) return { ...target, translationAvailable: true };
  const text = {
    sv: "Översättning saknas för denna övning. Välj ordets språk för ledtråden.",
    en: "This exercise has no reviewed translation. Select the word language for its hint.",
    sr: "За ову вежбу нема провереног превода. За наговештај изабери језик речи.",
  }[targetLanguage];
  return { hint: text, vagueHint: text, category: "", translationAvailable: false };
}
