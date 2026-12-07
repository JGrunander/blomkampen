import {publishedCatalog} from "@/content/runtime";
import type { WordData } from "@/data/swedishWords";
import {exerciseHint} from "@/content/exercises";
import {formatHintText} from "@/content/hintOrthography";

export type HintLanguage = import('@/content/validation').ContentLanguage;
type Result = { hint: string; vagueHint?: string; category: string; translationAvailable: boolean };

// The question describes the same Swedish hand alphabet for every support language.
const handAlphabetClue: Record<HintLanguage, readonly [category: string, question: string]> = {
  sv: ["Teckenspråk Alfabet", "Vilken svensk bokstav visar handen?"],
  en: ["Sign language alphabet", "Which Swedish letter does the hand show?"],
  sr: ["Азбука знаковног језика", "Које слово шведског алфабета показује рука?"],
  de: ["Fingeralphabet", "Welchen schwedischen Buchstaben zeigt die Hand?"],
  es: ["Alfabeto de la lengua de signos", "¿Qué letra del alfabeto sueco muestra la mano?"],
  "zh-Hans": ["手语字母表", "这只手表示哪个瑞典语字母？"],
  ja: ["手話の指文字", "この手はスウェーデン語のどの文字を表していますか？"],
  ko: ["수어 지문자", "이 손은 스웨덴어의 어떤 글자를 나타내나요?"],
  fr: ["Alphabet de la langue des signes", "Quelle lettre de l’alphabet suédois la main représente-t-elle ?"],
  fi: ["Viittomakielen sormiaakkoset", "Mitä ruotsin aakkosten kirjainta käsi näyttää?"],
  nb: ["Tegnspråkalfabetet", "Hvilken svensk bokstav viser hånden?"],
  da: ["Tegnsprogsalfabetet", "Hvilket svensk bogstav viser hånden?"],
};

// Whole-word practice accepts both sides of the family. Letter guessing uses
// the primary spelling only, so the clue must identify the matching side.
const maternalUncleClueSources: Readonly<Record<string, string>> = {
  "shared.extra.uncle.sv": "legacy.sv.0304",
  "shared.extra.uncle.sr": "legacy.sr.0304",
};

const paternalUncleClues: Record<HintLanguage, { hint: string; vagueHint: string }> = {
  sv: { hint: "Din pappas bror.", vagueHint: "Han hör till släkten på pappas sida, och hans barn är dina kusiner." },
  fi: { hint: "Isäsi veli.", vagueHint: "Tämä mies kuuluu isäsi puoleiseen sukuun, ja hänen lapsensa ovat serkkujasi." },
  da: { hint: "Din fars bror.", vagueHint: "Han hører til på din fars side af familien, og hans børn er dine fætre eller kusiner." },
  nb: { hint: "Broren til faren din.", vagueHint: "Han er i familien på farens side. Barna hans er søskenbarna dine." },
  en: { hint: "Your father's brother.", vagueHint: "This man is on your dad's side of the family. His children are your cousins." },
  es: { hint: "El hermano de tu padre.", vagueHint: "Este hombre es de la familia de tu padre. Sus hijos son tus primos." },
  fr: { hint: "Le frère de ton père.", vagueHint: "Cet homme fait partie de la famille de ton père. Ses enfants sont tes cousins ou tes cousines." },
  de: { hint: "Der Bruder deines Vaters.", vagueHint: "Dieser Mann gehört zur Familie deines Vaters. Seine Kinder sind deine Cousins oder Cousinen." },
  sr: { hint: "Брат твог оца.", vagueHint: "Он је из породице твог тате. Његова деца су ти рођаци." },
  "zh-Hans": { hint: "你爸爸的哥哥或弟弟。", vagueHint: "他是你爸爸那边的亲戚，他的孩子是你的堂兄弟姐妹。" },
  ko: { hint: "아버지의 남자 형제예요.", vagueHint: "아버지 쪽 친척인 남자예요. 그 사람의 아이들은 내 사촌이에요." },
  ja: { hint: "お父さんのお兄さんか弟です。", vagueHint: "お父さんのほうの親せきの男性で、その人の子どもはあなたのいとこです。" },
};

export function getHintInLanguage(currentWord: WordData, sourceLanguage: HintLanguage, targetLanguage: HintLanguage): Result {
  const ownHint = () => ({ ...currentWord, hint: formatHintText(currentWord.hint, targetLanguage),
    vagueHint: currentWord.vagueHint === undefined ? undefined : formatHintText(currentWord.vagueHint, targetLanguage), translationAvailable: true });
  // Teacher-authored clues retain priority over the built-in catalog.
  if (currentWord.requiredMediaId?.startsWith("sv-handalphabet.")) {
    const [category, hint] = handAlphabetClue[targetLanguage];
    return { hint, vagueHint: hint, category: `🔤 ${category}`, translationAvailable: true };
  }
  if (currentWord.clueLanguage === targetLanguage) return ownHint();
  if(currentWord.entryId){
    const source=publishedCatalog.entries.find(e=>e.entryId===currentWord.entryId);
    if(source){
      const maternalSourceId = maternalUncleClueSources[source.entryId];
      const maternalSource = maternalSourceId
        ? publishedCatalog.entries.find(entry => entry.entryId === maternalSourceId)
        : undefined;
      const clueSource = maternalSource?.acceptedAnswers[0] === currentWord.word ? maternalSource : source;
      const hint = source.entryId === "shared.extra.uncle.fi" && currentWord.word === "SETÄ"
        ? paternalUncleClues[targetLanguage]
        : exerciseHint(publishedCatalog, clueSource, targetLanguage);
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

