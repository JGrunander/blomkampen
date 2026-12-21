import "./SoundPlayModePicker.css";
import { useState } from "react";
import { approvedCategoriesFor } from "@/content/approvedSoundPlayBanks";
import * as Dialog from "@radix-ui/react-dialog";
import { Check, ChevronDown, X } from "lucide-react";
import { localSoundPlay } from "@/content/localSoundPlay";
import { beginnerWords } from "@/content/beginnerWords";
import type { ContentLanguage } from "@/content/validation";
import { swedishPracticeModes, type PracticeMode as SoundPlayMode } from "@/content/swedishListeningPath";
import { englishModes } from "@/content/englishSoundPlay";

const details: Partial<Record<SoundPlayMode, [string, string, string, string]>> = {
  beginner: ["Blomkampen nybörjare", "Tre bokstäver, fem val. Den sista övningen.", "Blomkampen beginner", "Three letters and five choices."],
  course: ["Träna steg för steg", "Följ övningarna i en bestämd ordning.", "Step by step", "Follow the activities in a set order."],
  all: ["Blanda övningar", "Få olika sorters övningar i slumpad ordning.", "Mixed practice", "Try different activities in random order."],
  listen: ["Lyssna på ljud", "Vad är det som låter?", "Recognise sounds", "What can you hear?"],
  rhyme: ["Hitta rim", "Vad rimmar på?", "Find rhymes", "What rhymes with?"],
  sentence: ["Räkna ord", "Hur många ord hör du i meningen?", "Count words", "How many words can you hear in the sentence?"],
  syllables: ["Klappa stavelser", "Hur många stavelser hör du?", "Clap syllables", "How many syllables can you hear?"],
  compounds: ["Sätt ihop ord", "Vad blir orden tillsammans?", "Put words together", "What do the words make together?"],
  removePart: ["Ta bort en del", "Vad blir kvar?", "Remove a part", "What is left?"],
  onset: ["Första ljudet", "Vilket börjar med samma ljud?", "First sounds", "Which starts with the same sound?"],
  oddOnset: ["Vilket ord börjar annorlunda?", "Vilket börjar annorlunda?", "Find the different first sound", "Which starts differently?"],
  ending: ["Sista ljudet", "Vilket slutar med samma ljud?", "Last sounds", "Which ends with the same sound?"],
  phonemes: ["Ljuda ihop", "Vilket ord bildar ljuden?", "Blend sounds", "What word do the sounds make?"],
  memory: ["Lyssningsminne", "Kom ihåg det du hör. En separat minneslek.", "Listening memory", "Remember what you hear. A separate memory game."],
  first: ["Lyssna – först", "Vilket ord hörde du först?", "Listen – first", "Which word did you hear first?"],
  middle: ["Lyssna – i mitten", "Vilket ord hörde du i mitten?", "Listen – middle", "Which word did you hear in the middle?"],
  last: ["Lyssna – sist", "Vilket ord hörde du sist?", "Listen – last", "Which word did you hear last?"],
};
const icons: Partial<Record<SoundPlayMode, string>> = {
  beginner: "🌸", course: "👣", all: "🔀", listen: "👂", rhyme: "💬", sentence: "🔢", syllables: "👏", quantity: "⏱️",
  compounds: "🧩", removePart: "✂️", onset: "🔊", oddOnset: "🔍", ending: "🔊", phonemes: "👂", memory: "🧠", first: "👂", middle: "👂", last: "👂",
};
const norwegianDescriptions: Partial<Record<SoundPlayMode, string>> = {
  sentence: "Lytt og tell ordene du hører. Sammensatte ord teller som ett ord.",
  syllables: "Lytt og klapp stavelsene. Én stavelse kan inneholde flere bokstaver.",
  memory: "Husk rekkefølgen i en egen lyttelek.",
  oddOnset: "To ord begynner med samme lyd, ett begynner annerledes.",
  removePart: "Hør et sammensatt ord, ta bort den nevnte delen og finn bildet av ordet som står igjen.",
};
const danishDescriptions: Partial<Record<SoundPlayMode, string>> = {
 course:"Følg øvelserne i rækkefølge.",all:"Bland forskellige øvelser.",
 listen:"Lyt til en lyd, og vælg billedet.",rhyme:"Find ord, der rimer.",
 sentence:"Lyt og tæl ordene. Sammensatte ord tæller som ét ord.",
 syllables:"Lyt og klap de stavelser, du hører.",blend:"Sæt to orddele sammen.",
 onset:"Find ord med samme første lyd.",
 oddOnset:"To ord begynder med samme lyd. Find det tredje ord, som begynder anderledes.",
 removePart:"Hør et sammensat ord, fjern den nævnte del, og vælg billedet af det ord, der er tilbage.",memory:"Husk ordenes rækkefølge i en separat lytteleg.",
 first:"Hvilket ord hørte du først?",middle:"Hvilket ord hørte du i midten?",last:"Hvilket ord hørte du sidst.",
};
const spanishDescriptions: Partial<Record<SoundPlayMode,string>> = {
  course:"Practica paso a paso, empezando por escuchar.",
  all:"Mezcla distintos juegos de sonidos.",
  listen:"Escucha un sonido y elige su imagen.",
  rhyme:"Escucha y encuentra las palabras que riman.",
  sentence:"Escucha la frase y cuenta las palabras pronunciadas.",
  syllables:"Escucha la palabra y da una palmada por cada sílaba.",
  blend:"Une las partes que escuchas para formar una palabra.",
  compounds:"Une las partes que escuchas para formar una palabra.",
  onset:"Busca palabras que empiezan con el mismo sonido.",
  oddOnset:"Escucha tres palabras: dos empiezan igual y una tiene otro sonido inicial.",
  removePart:"Escucha una palabra compuesta, quita la parte indicada y busca la imagen de lo que queda.",
  memory:"Recuerda el orden de las palabras en un juego aparte.",
  first:"¿Qué palabra escuchaste primero?",
  middle:"¿Qué palabra escuchaste en medio?",
  last:"¿Qué palabra escuchaste al final?",
};
const frenchDescriptions: Partial<Record<SoundPlayMode,string>> = {
 course:"Suis les étapes dans l’ordre.",all:"Mélange les activités.",
 listen:"Écoute un son et choisis l’image.",rhyme:"Trouve les mots qui riment.",
 sentence:"Écoute et compte les mots prononcés.",
 syllables:"Écoute et frappe les syllabes entendues.",
 blend:"Recompose le mot à partir des syllabes.",removePart:"Écoute le mot composé, enlève la partie indiquée et trouve le mot qui reste.",onset:"Trouve le même premier son.",oddOnset:"Deux mots commencent par le même son. Trouve celui qui commence autrement.",
 memory:"Retiens les mots dans l’ordre dans un jeu séparé."
};
const chineseDescriptions: Partial<Record<SoundPlayMode,string>> = {
  course:"按步骤练习不同的听力任务。",all:"混合练习不同的听力任务。",
  listen:"听录音，找出发出声音的事物。",rhyme:"听词尾的韵母，辨认押韵。",
  sentence:"听完整句话，数一数里面有几个词，不按汉字个数数。",
  syllables:"听一个词，按听到的音节拍手，不按笔画或字形数。",
  onset:"听词语开头的声母。",oddOnset:"听三个词。两个词的声母相同，找出不同的那个。",
  blend:"把听到的词语部分连起来。",removePart:"听复合词，去掉说出的部分，选出剩下的词对应的图片。",
  memory:"记住听到的三个词语的先后顺序；不混入主游戏。",
  first:"第一个听到的词语是什么？",middle:"中间听到的词语是什么？",last:"最后听到的词语是什么？"
};
const koreanDescriptions: Partial<Record<SoundPlayMode,string>> = {
  course:"소리 놀이를 차례대로 연습해요.",
  all:"여러 소리 놀이를 섞어서 연습해요.",
  listen:"녹음된 소리를 듣고 알맞은 그림을 골라요.",
  rhyme:"끝 음절이 같은 낱말을 찾아요.",
  sentence:"문장을 듣고 띄어 읽는 말 덩어리(어절)를 세어 봐요. 조사는 앞말과 함께 세요.",
  syllables:"실제로 들리는 음절마다 한 번씩 박수 쳐요.",
  blend:"소리를 천천히 이어서 낱말을 만들어요.",
  onset:"첫 자음 소리가 같은 낱말을 찾아요.",
  oddOnset:"세 낱말을 들어요. 둘은 첫소리가 같고 하나는 달라요. 다른 그림을 골라요.",
  removePart:"합쳐진 낱말에서 들려준 앞부분을 빼고 남은 낱말의 그림을 골라요.",
  memory:"세 낱말을 들은 순서를 기억하는 별도 놀이예요.",
  first:"첫 번째로 들은 낱말을 찾아요.",
  middle:"가운데 들은 낱말을 찾아요.",
  last:"마지막에 들은 낱말을 찾아요.",
};
const japaneseDescriptions: Partial<Record<SoundPlayMode,string>> = {
  course:"いろいろな音あそびを順番に練習します。",
  all:"音あそびをまぜて練習します。",
  listen:"録音を聞いて、音の出るものをえらびます。",
  rhyme:"さいごに同じ拍（モーラ）が聞こえることばをさがします。",
  syllables:"文字の数ではなく、聞こえる拍を数えます。っ・ん・長い母音も一拍。",
  blend:"音をゆっくりつなげて、ことばをつくります。",
  onset:"はじめに聞こえる音をえらびます。",
  oddOnset:"三つのことばをきいてね。二つは同じ拍ではじまるよ。ちがうのはどれ？",
  removePart:"くっついたことばから、言われた部分をとって、のこったことばの絵をえらぼう。",
  memory:"聞こえた三つのことばの順番をおぼえる、べつのあそびです。",
  first:"さいしょに聞こえたことばは？",
  middle:"まんなかに聞こえたことばは？",
  last:"さいごに聞こえたことばは？",
};
const serbianDescriptions: Partial<Record<SoundPlayMode,string>> = {
 course:"Вежбај редом, корак по корак.",all:"Мешај различите звучне игре.",
 listen:"Послушај звук и пронађи одговарајућу слику.",
 rhyme:"Пронађи речи које се римују.",
 sentence:"Послушај реченицу и преброј изговорене речи.",
 syllables:"Послушај реч и пљесни за сваки слог.",
 blend:"Споји слогове у реч.",onset:"Пронађи исти први глас.",oddOnset:"Послушај три речи: две почињу истим гласом, а трећа другим.",removePart:"Послушај сложену реч, избаци наведени део и изабери слику преостале речи.",
 memory:"Запамти редослед речи у посебној игри.",
 first:"Која реч је била прва?",middle:"Која је била у средини?",last:"Која је била последња?"
};
const germanDescriptions: Partial<Record<SoundPlayMode,string>> = {
 course:"Übe die Aufgaben nacheinander.",all:"Mische verschiedene Übungen.",
 listen:"Hör genau zu und wähle das passende Bild.",rhyme:"Finde Wörter, die sich reimen.",
 sentence:"Hör den Satz und zähle die gesprochenen Wörter.",
 syllables:"Hör das Wort und klatsche seine Silben.",
 blend:"Füge die Wortteile zusammen.",onset:"Finde denselben Anfangslaut.",oddOnset:"Höre drei Wörter: Zwei beginnen gleich, eines mit einem anderen Laut.",removePart:"Höre das zusammengesetzte Wort, nimm den genannten Teil weg und wähle das Bild des übrigen Wortes.",
 memory:"Merke dir die Reihenfolge im eigenen Hörspiel.",
 first:"Welches Wort war zuerst?",middle:"Welches Wort war in der Mitte?",last:"Welches Wort war zuletzt?"
};
const finnishDescriptions: Partial<Record<SoundPlayMode, string>> = {
  sentence: "Kuuntele lause ja napauta kerran jokaista sanaa kohti.",
  syllables: "Kuuntele sana ja taputa tavut. Pitkä äänne ei ole ylimääräinen tavu.",
  quantity: "Erota lyhyet ja pitkät äänteet toisistaan.",
  removePart: "Kuuntele yhdyssana. Poista pyydetty osa ja valitse jäljelle jäävä sana.",
  oddOnset: "Vaikeampi alkuäännetehtävä: kaksi alkaa samalla äänteellä, yksi eri äänteellä.",
};
export function soundPracticeLabel(language: ContentLanguage, mode: string) {
  if (mode === "beginner") return language === "en" ? "Blomkampen beginner" : "Blomkampen nybörjare";
  const modes = localSoundPlay(language)?.modes ?? (language === "en" ? englishModes : swedishPracticeModes);
  // Local compound tasks use the "compounds" stage, while their selector uses "blend".
  const pickerMode = language !== "sv" && language !== "en" && mode === "compounds" ? "blend" : mode;
  const fallback = modes.find(item => item.value === pickerMode)?.label ?? mode;
  const copy = details[mode as SoundPlayMode];
  return copy && (language === "sv" || language === "en") ? copy[language === "en" ? 2 : 0] : fallback;
}
export type SoundCategorySelection = { mode: SoundPlayMode; categoryId?: string };
export function soundCategorySelectionKey(selection: SoundCategorySelection) {
  return JSON.stringify([selection.mode, selection.categoryId ?? null]);
}
// Use the same published locale modes and approved bank registry as the in-game picker.
export function soundCategoryOptions(language: ContentLanguage): (SoundCategorySelection & {label: string})[] {
  const modes: readonly {value: SoundPlayMode; label: string}[] =
    localSoundPlay(language)?.modes ?? (language === "en" ? englishModes : swedishPracticeModes);
  const individual = modes.filter(m => !["course", "all", "beginner"].includes(m.value));
  const options = individual.map(m => ({mode:m.value,label:soundPracticeLabel(language,m.value)}));
  const categories = approvedCategoriesFor(language)
    .filter(c => !modes.some(m => m.label === c.label) && soundPracticeLabel(language,c.mode) !== c.label)
    .map(c => ({mode:c.mode,categoryId:c.id,label:c.label}));
  return [...options,...categories];
}
// The same runtime choices are accepted by shared assignments; never accept arbitrary URL mode or category IDs.
export function soundShareOptions(language: ContentLanguage): SoundCategorySelection[] {
  const modes = localSoundPlay(language)?.modes ?? (language === "en" ? englishModes : swedishPracticeModes);
  const general = modes.filter(m=>m.value==="all"||m.value==="course").map(m=>({mode:m.value}));
  return [...general,...soundCategoryOptions(language),...(beginnerWords[language]?.length===50?[{mode:"beginner" as const}]:[])];
}
// Skill explanations must follow the spoken language rather than letters on screen.
export function soundPracticeDescription(language: ContentLanguage, mode: SoundPlayMode): string {
  const copy = details[mode];
  if (language === "sv") return copy?.[1] ?? "";
  if (language === "en") return copy?.[3] ?? "";
  const byLocale = {
    fi:finnishDescriptions, nb:norwegianDescriptions, da:danishDescriptions,
    es:spanishDescriptions, fr:frenchDescriptions, de:germanDescriptions,
    sr:serbianDescriptions, "zh-Hans":chineseDescriptions,
    ja:japaneseDescriptions, ko:koreanDescriptions,
  } satisfies Record<Exclude<ContentLanguage,"sv" | "en">, Partial<Record<SoundPlayMode,string>>>;
  return byLocale[language]?.[mode] ?? "";
}
export default function SoundPlayModePicker({ language = "sv", value, categoryId, categorySelections, onChange, open: controlledOpen, onOpenChange }: { open?: boolean; onOpenChange?: (open: boolean) => void; language?: ContentLanguage; value: SoundPlayMode; categoryId?: string; categorySelections?: readonly SoundCategorySelection[]; onChange: (mode: SoundPlayMode, categoryId?: string) => void }) {
  const [localOpen, setLocalOpen] = useState(false);
  const open = controlledOpen ?? localOpen;
  const setOpen = onOpenChange ?? setLocalOpen;
  const local = localSoundPlay(language);
  const english = language === "en";
  const finnish = language === "fi";
  const norwegian = language === "nb";
  const danish = language === "da";
  const french = language === "fr";
  const spanish = language === "es";
  const german = language === "de";
  const serbian = language === "sr";
  const chinese = language === "zh-Hans";
  const japanese = language === "ja";
  const korean = language === "ko";
  const modes: readonly { value: SoundPlayMode; label: string }[] = local?.modes ?? (english ? englishModes : swedishPracticeModes);
  // Keep related skills adjacent, with each activity in its own grid cell.
  const categories = approvedCategoriesFor(language).filter(c => !modes.some(m => m.label === c.label) && soundPracticeLabel(language,c.mode) !== c.label);
  const harderOnset = modes.find(mode => mode.value === "oddOnset");
  const title = korean ? "연습을 골라요" : japanese ? "れんしゅうをえらぶ" : chinese ? "选择练习" : serbian ? "Изабери вежбу" : german ? "Übung auswählen" : french ? "Choisir une activité" : spanish ? "Elige un ejercicio" : danish ? "Vælg øvelse" : norwegian ? "Velg øvelse" : finnish ? "Valitse harjoitus" : english ? "Choose your practice" : language === "sv" ? "Välj träning" : local?.name ?? "Välj träning";
  const card = (mode: typeof modes[number]) => {
    const description = soundPracticeDescription(language, mode.value as SoundPlayMode);
    const selected = categorySelections?.length ? categorySelections.some(c=>c.mode===mode.value&&!c.categoryId) : !categoryId && value === mode.value;
    return <button key={mode.value} type="button" data-practice-mode={mode.value} aria-pressed={selected}
      onClick={() => { onChange(mode.value); setOpen(false); }}
      className={`sound-mode-card flex min-h-20 w-full items-start gap-3 rounded-2xl border-2 p-3 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-700 ${selected ? "border-purple-500 bg-purple-100 text-purple-950" : "border-purple-100 bg-white/80 text-purple-950 hover:border-purple-300 hover:bg-purple-50"}`}>
      <span aria-hidden="true" className="text-2xl shrink-0">{icons[mode.value] ?? "👂"}</span>
      <span className="min-w-0 flex-1"><span className="block font-extrabold">{language === "sv" && mode.value === "oddOnset" ? "Börjar annorlunda" : soundPracticeLabel(language, mode.value)}</span>
        {description && <span className="mt-1 block text-sm font-normal leading-snug">{description}</span>}</span>
      <Check aria-hidden="true" className={`h-5 w-5 shrink-0 ${selected ? "" : "invisible"}`} />
    </button>;
  };
  return <Dialog.Root open={open} onOpenChange={setOpen}>
    <Dialog.Trigger className="bornholm-picker-pill bornholm-mode-trigger" aria-label={title}>
      <span aria-hidden="true">{icons[value] ?? "👂"}</span>
      <span className="flex min-w-0 flex-col items-start leading-tight">
        <span className="text-[10px] font-normal">{title}</span>
        <span>{categorySelections?.length ? categorySelections.map(selection=>soundCategoryOptions(language).find(option=>soundCategorySelectionKey(option)===soundCategorySelectionKey(selection))?.label ?? soundPracticeLabel(language,selection.mode)).join(", ") : categories.find(c=>c.id===categoryId)?.label ?? soundPracticeLabel(language, value)}</span>
      </span>
      <ChevronDown aria-hidden="true" className="bornholm-picker-chevron" />
    </Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-[10000] bg-black/25 backdrop-blur-sm" />
      <Dialog.Content className="sound-mode-dialog fixed left-1/2 top-1/2 z-[10001] flex -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-3xl border-2 border-purple-200 bg-[#fffaf0] shadow-xl">
        <header className="sound-mode-header">
        <div className="flex items-center justify-between gap-3">
          <Dialog.Title className="text-xl font-extrabold text-purple-950">{title}</Dialog.Title>
          <Dialog.Close aria-label={korean ? "닫기" : japanese ? "とじる" : serbian ? "Затвори" : german ? "Schließen" : french ? "Fermer" : spanish ? "Cerrar" : chinese ? "关闭" : danish ? "Luk" : norwegian ? "Lukk" : finnish ? "Sulje" : english ? "Close" : "Stäng"} className="grid min-h-11 min-w-11 place-items-center rounded-full border bg-white text-purple-950"><X aria-hidden="true" /></Dialog.Close>
        </div>
        <Dialog.Description className="mt-1 text-sm text-purple-950">
          {korean ? "차례로 연습하거나 한 가지 놀이를 골라 보세요." : japanese ? "じゅんばんに練習したり、ひとつの音あそびを選んだりできます。" : serbian ? "Вежбај корак по корак, помешај игре или изабери једну вежбу." : german ? "Übe Schritt für Schritt, mische die Spiele oder wähle eine Übung." : french ? "Avance pas à pas, mélange les jeux ou choisis un exercice." : spanish ? "Practica paso a paso, mezcla los juegos o elige una actividad." : danish ? "Øv trin for trin, bland opgaverne eller vælg én øvelse." : norwegian ? "Øv trinnvis, bland oppgavene eller velg én øvelse." : finnish ? "Harjoittele vaiheittain, sekoita tehtäviä tai valitse harjoitus." : english ? "Follow the steps, mix activities or choose one activity below." : language === "sv" ? "Följ stegen, blanda övningar eller välj ett moment nedan." : title}
        </Dialog.Description>
        </header>
        <div className="sound-mode-scroll">
          <div className="sound-mode-primary">{modes.filter(mode => mode.value === "course" || mode.value === "all").map(card)}</div>
          <h3 className="mb-2 mt-5 font-extrabold text-purple-950">{korean ? "한 가지 놀이 고르기" : japanese ? "ひとつえらぼう" : serbian ? "Изабери једну вежбу" : german ? "Eine Übung wählen" : french ? "Choisir un exercice" : spanish ? "Elige una actividad" : danish ? "Vælg én øvelse" : norwegian ? "Velg én øvelse" : finnish ? "Valitse yksi harjoitus" : english ? "Choose one activity" : language === "sv" ? "Välj en övning" : title}</h3>
          <div className="sound-mode-exercises">
            {modes.filter(mode => mode.value !== "course" && mode.value !== "all" && mode.value !== "beginner" && mode.value !== "oddOnset")
              .flatMap(mode => mode.value === "onset" && harderOnset ? [mode, harderOnset] : [mode]).map(card)}
            {categories.map(category => <button key={category.id} type="button" data-practice-category={category.id} aria-pressed={categorySelections?.length ? categorySelections.some(c=>c.categoryId===category.id) : categoryId === category.id}
              className="sound-mode-card min-h-20 rounded-2xl border-2 border-purple-200 p-3 text-left font-extrabold text-purple-950 aria-pressed:bg-purple-100"
              onClick={() => { onChange(category.mode, category.id); setOpen(false); }}>{category.label}</button>)}
          </div>
          {beginnerWords[language]?.length === 50 && <div className="sound-mode-beginner mt-5 border-t-2 border-purple-200 pt-4">
            <h3 className="mb-2 font-extrabold text-purple-950">{english ? "Final activity" : "Sista övningen"}</h3>
            <button type="button" data-practice-mode="beginner" aria-pressed={value === "beginner"}
              onClick={() => { onChange("beginner"); setOpen(false); }}
              className={`sound-mode-card flex min-h-20 w-full items-center gap-3 rounded-2xl border-2 p-4 text-left font-extrabold text-purple-950 ${value === "beginner" ? "border-purple-500 bg-purple-100" : "border-purple-100 bg-white/80 hover:border-purple-300"}`}>
              <span aria-hidden="true" className="text-3xl">🌸</span>
              <span className="min-w-0 flex-1">{soundPracticeLabel(language,"beginner")}<span className="mt-1 block text-sm font-normal">{english ? "50 easy words · 3 letters · 2 extra letter choices" : "50 superlätta ord · 3 bokstäver · 2 extra bokstavsval"}</span></span>
              <Check aria-hidden="true" className={`h-5 w-5 shrink-0 ${value === "beginner" ? "" : "invisible"}`} />
            </button>
          </div>}
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}

