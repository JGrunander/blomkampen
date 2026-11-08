import {publishedCatalog} from "@/content/runtime";
import type { WordData } from "@/data/swedishWords";
import {exerciseHint} from "@/content/exercises";
import {formatHintText} from "@/content/hintOrthography";

export type HintLanguage = import('@/content/validation').ContentLanguage;
type Result = { hint: string; vagueHint?: string; category: string; translationAvailable: boolean };

export function getHintInLanguage(currentWord: WordData, sourceLanguage: HintLanguage, targetLanguage: HintLanguage): Result {
  const ownHint = () => ({ ...currentWord, hint: formatHintText(currentWord.hint, targetLanguage),
    vagueHint: currentWord.vagueHint === undefined ? undefined : formatHintText(currentWord.vagueHint, targetLanguage), translationAvailable: true });
  // Teacher-authored clues retain priority over the built-in catalog.
  if (currentWord.clueLanguage === targetLanguage) return ownHint();
  if(currentWord.entryId){
    const source=publishedCatalog.entries.find(e=>e.entryId===currentWord.entryId);
    if(source){
      const hint=exerciseHint(publishedCatalog,source,targetLanguage);
      if(hint)return {...hint,category:sourceLanguage===targetLanguage?currentWord.category:publishedCatalog.categories.find(c=>c.id===source.categoryIds[0])?.labels[targetLanguage]??'',translationAvailable:true};
    }
  }
  if (!currentWord.clueLanguage && sourceLanguage === targetLanguage) return ownHint();
  const text = {
    fi: "Tälle tehtävälle ei vielä ole suomenkielistä vihjettä. Valitse sanan kieli.",
    da: "Denne opgave har endnu ikke en gennemgået dansk ledetråd. Vælg ordets sprog.",
    nb: "Denne oppgaven har ennå ikke et kvalitetssikret hint på bokmål. Velg språket til ordet.",
    fr: "Cette activité ne dispose pas encore d’un indice traduit et vérifié. Choisis la langue du mot.",
    sv: "Översättning saknas för denna övning. Välj ordets språk för ledtråden.",
    en: "This exercise has no reviewed translation. Select the word language for its hint.",
    sr: "За ову вежбу нема провереног превода. За наговештај изабери језик речи.",
    de: "Für diese Übung fehlt ein geprüfter Hinweis auf Deutsch. Wähle die Sprache des gesuchten Wortes.",
    es: "Esta actividad no tiene una pista revisada en español. Elige el idioma de la respuesta.",
    'zh-Hans': "这道练习还没有经过审核的中文提示。请选择答案的语言。",
    ja: "この問題には確認済みの日本語のヒントがありません。答えの言語を選んでください。",
    ko: "이 문제에는 검토된 한국어 힌트가 아직 없어요. 정답의 언어를 선택해 주세요.",
  }[targetLanguage];
  return { hint: text, vagueHint: text, category: "", translationAvailable: false };
}

