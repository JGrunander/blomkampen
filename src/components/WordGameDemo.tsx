import { soundPlayDisplayName } from '@/content/soundPlayDisplayName';
import { useEffect, useState, type ReactElement } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import type { ContentLanguage } from '@/content/validation';


const soundDemoCopy: Record<string, string[]> = {
  "sv": [
    "Språklekar",
    "Se hur % fungerar",
    "Stäng",
    "Läs förklaringen",
    "Spelinställningar",
    "Ord på",
    "Välj en lek",
    "Lyssna",
    "Räkna ord",
    "Visa ledtråd",
    "Rätt!",
    "Nästa",
    "Lyssna på meningen och räkna orden.",
    "Snön faller",
    "2 ord"
  ],
  "en": [
    "Language Play",
    "See how % works",
    "Close",
    "Read the instructions",
    "Game settings",
    "Words in",
    "Choose an activity",
    "Listen",
    "Count words",
    "Show hint",
    "Correct!",
    "Next",
    "Listen to the sentence and count the words.",
    "Snow falls",
    "2 words"
  ],
  "nb": [
    "Språklek",
    "Se hvordan % fungerer",
    "Lukk",
    "Les forklaringen",
    "Spillinnstillinger",
    "Ord på",
    "Velg en lek",
    "Lytt",
    "Tell ord",
    "Vis hint",
    "Riktig!",
    "Neste",
    "Lytt til setningen og tell ordene.",
    "Snøen faller",
    "2 ord"
  ],
  "da": [
    "Sprogleg",
    "Se hvordan % fungerer",
    "Luk",
    "Læs forklaringen",
    "Spilindstillinger",
    "Ord på",
    "Vælg en leg",
    "Lyt",
    "Tæl ord",
    "Vis ledetråd",
    "Rigtigt!",
    "Næste",
    "Lyt til sætningen og tæl ordene.",
    "Sneen falder",
    "2 ord"
  ],
  "fi": [
    "Kielileikki",
    "Katso, miten % toimii",
    "Sulje",
    "Lue ohjeet",
    "Peliasetukset",
    "Sanojen kieli",
    "Valitse leikki",
    "Kuuntele",
    "Laske sanat",
    "Näytä vihje",
    "Oikein!",
    "Seuraava",
    "Kuuntele lause ja laske sanat.",
    "Lumi sataa",
    "2 sanaa"
  ],
  "is": [
    "Málleikur",
    "Sjáðu hvernig % virkar",
    "Loka",
    "Lesa leiðbeiningar",
    "Leikstillingar",
    "Orð á",
    "Veldu leik",
    "Hlustaðu",
    "Teldu orð",
    "Sýna vísbendingu",
    "Rétt!",
    "Næsta",
    "Hlustaðu á setninguna og teldu orðin.",
    "Snjór fellur",
    "2 orð"
  ],
  "de": [
    "Sprachspiel",
    "So funktioniert %",
    "Schließen",
    "Anleitung lesen",
    "Spieleinstellungen",
    "Wörter auf",
    "Wähle ein Spiel",
    "Hör zu",
    "Zähle Wörter",
    "Hinweis zeigen",
    "Richtig!",
    "Weiter",
    "Höre den Satz und zähle die Wörter.",
    "Schnee fällt",
    "2 Wörter"
  ],
  "fr": [
    "Jeux de sons",
    "Découvre %",
    "Fermer",
    "Lire les instructions",
    "Paramètres du jeu",
    "Langue des mots",
    "Choisis un jeu",
    "Écoute",
    "Compte les mots",
    "Afficher un indice",
    "Bravo !",
    "Suivant",
    "Écoute la phrase et compte les mots.",
    "Il neige",
    "2 mots"
  ],
  "es": [
    "Juegos sonoros",
    "Descubre cómo funciona %",
    "Cerrar",
    "Leer las instrucciones",
    "Ajustes del juego",
    "Palabras en",
    "Elige un juego",
    "Escucha",
    "Cuenta palabras",
    "Mostrar pista",
    "¡Correcto!",
    "Siguiente",
    "Escucha la frase y cuenta las palabras.",
    "Cae nieve",
    "2 palabras"
  ],
  "it": [
    "Giocasuoni",
    "Scopri come funziona %",
    "Chiudi",
    "Leggi le istruzioni",
    "Impostazioni",
    "Parole in",
    "Scegli un gioco",
    "Ascolta",
    "Conta le parole",
    "Mostra indizio",
    "Giusto!",
    "Avanti",
    "Ascolta la frase e conta le parole.",
    "Cade neve",
    "2 parole"
  ],
  "sr": [
    "Језичке игре",
    "Погледај како раде %",
    "Затвори",
    "Прочитај упутство",
    "Подешавања игре",
    "Језик речи",
    "Изабери игру",
    "Слушај",
    "Број речи",
    "Прикажи помоћ",
    "Тачно!",
    "Даље",
    "Послушај реченицу и преброј речи.",
    "Снег пада",
    "2 речи"
  ],
  "uk": [
    "Мовні ігри",
    "Дізнайся, як працюють %",
    "Закрити",
    "Прочитати інструкції",
    "Налаштування гри",
    "Мова слів",
    "Обери гру",
    "Слухай",
    "Порахуй слова",
    "Показати підказку",
    "Правильно!",
    "Далі",
    "Послухай речення та порахуй слова.",
    "Сніг падає",
    "2 слова"
  ],
  "zh-Hans": [
    "语言游戏",
    "看看%怎么玩",
    "关闭",
    "阅读说明",
    "游戏设置",
    "词语语言",
    "选择游戏",
    "听一听",
    "数词语",
    "显示提示",
    "正确！",
    "下一题",
    "听句子并数一数词语。",
    "雪 在下",
    "2 个词"
  ],
  "ja": [
    "ことばあそび",
    "%の遊び方",
    "閉じる",
    "説明を読む",
    "ゲーム設定",
    "ことばの言語",
    "遊びを選ぶ",
    "聞く",
    "ことばを数える",
    "ヒントを見る",
    "正解！",
    "次へ",
    "文を聞いて、ことばを数えよう。",
    "雪が 降る",
    "2つのことば"
  ],
  "ko": [
    "언어 놀이",
    "% 하는 방법",
    "닫기",
    "설명 읽기",
    "게임 설정",
    "단어 언어",
    "놀이 선택",
    "듣기",
    "단어 세기",
    "힌트 보기",
    "정답!",
    "다음",
    "문장을 듣고 단어를 세어 보세요.",
    "눈이 내려요",
    "2개 단어"
  ]
};
const soundCopy = (language: ContentLanguage) => [soundPlayDisplayName(language), ...(soundDemoCopy[language] ?? soundDemoCopy.en).slice(1)];
export function LocalSoundDemo({language}: {language: ContentLanguage}) {
 const c = soundCopy(language);
 const [step, setStep] = useState(0);
 useEffect(() => { if(step >= 5) return; const timer = setTimeout(() => setStep(s => s + 1), 5000); return () => clearTimeout(timer); }, [step]);
 const words = c[13].split(' ');
 return <div className="aspect-video w-full rounded-xl bg-[#fff8ed] flex flex-col items-center justify-center gap-3 p-3 text-center" aria-label={c[0]}>
 <strong className="text-lg sm:text-2xl">{c[0]}</strong>
 <div className="flex flex-wrap justify-center gap-2 text-sm font-bold"><span className="rounded-full bg-purple-900 text-white px-3 py-2">⚙ {c[4]}</span><span className="rounded-full border border-amber-400 px-3 py-2">{c[5]} · {language}</span></div>
 <strong className="text-lg">{[c[6],c[8],c[7],c[9],c[8],c[11]][step]}</strong>
 {step === 0 ? <span className="rounded-full bg-orange-100 px-4 py-2">{c[0]} ▾</span> : step === 1 ? <span className="rounded-full bg-purple-100 px-4 py-2">{c[8]} ▾</span> : step === 2 ? <span className="rounded-full bg-blue-500 text-white px-5 py-2">🔊 {c[7]}</span> : step === 3 ? <span className="text-2xl font-bold">{c[13]}</span> : <><div className="flex flex-wrap justify-center gap-2 text-xl font-black">{words.map((word,i)=><span key={i} className={i%2 ? 'text-green-700' : 'text-purple-950'}>{word}</span>)}</div><strong>{c[14]}</strong><div className="flex gap-3"><span className="rounded-xl bg-green-200 px-4 py-2">✓ {c[10]}</span><span className="rounded-xl bg-cyan-200 px-4 py-2">{c[11]} 👉</span></div></>}
 <div className="flex gap-2 items-center">{Array.from({length:6},(_,i)=><button key={i} type="button" aria-label={String(i+1)} aria-current={step===i} onClick={()=>setStep(i)} className={step===i?'h-3 w-3 rounded-full bg-purple-800':'h-3 w-3 rounded-full border border-purple-500'} />)}<button type="button" aria-label="↻" onClick={()=>setStep(0)} className="px-2 text-xl">↻</button></div>
 </div>;
}

export function wordGameDemoLabel(language: ContentLanguage, soundPlay = false) {
 if (soundPlay) { const c = soundCopy(language); return c[1].replace('%', c[0]); }
 return language === 'sv' ? 'Se hur Blomkampen fungerar' : language === 'en' ? 'See how Bloombattle works' : 'See how Blomkampen works';
}

export function WordGameDemo({ language, children, soundPlay = false }: { language: ContentLanguage; children: ReactElement; soundPlay?: boolean }) {
 const swedish = language === 'sv';
 const label = wordGameDemoLabel(language, soundPlay);
 const video = 'blomkampen-demo.mp4';
 const c = soundCopy(language);
 const description = soundPlay ? c[12] : swedish
  ? 'En 30 sekunder lång film som visar hur du spelar.'
  : 'A 30-second video showing how to play. The text in the video is in Swedish.';
 return <Dialog.Root>
  <Dialog.Trigger asChild>{children}</Dialog.Trigger>
  <Dialog.Portal>
   <Dialog.Overlay className="fixed inset-0 z-[22000] bg-purple-950/75" />
   <Dialog.Content lang={soundPlay ? language : swedish ? 'sv' : 'en'} className="fixed left-1/2 top-1/2 z-[22001] max-h-[92dvh] w-[min(94vw,800px)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl bg-[#fff8ed] p-4 text-purple-950 shadow-2xl sm:p-6">
    <header className="mb-3 flex items-center justify-between gap-3">
     <Dialog.Title className="text-xl font-black sm:text-2xl">{label}</Dialog.Title>
     <Dialog.Close className="inline-flex shrink-0 items-center gap-2 min-h-11 rounded-full border border-purple-300 bg-white px-4 font-bold hover:bg-purple-100">
      <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>
      {soundPlay ? c[2] : swedish ? 'Stäng' : 'Close'}
     </Dialog.Close>
    </header>
    <Dialog.Description className="sr-only">{description}</Dialog.Description>
    {soundPlay ? <LocalSoundDemo language={language} /> : <video controls autoPlay playsInline preload="metadata" className="aspect-video w-full rounded-xl bg-[#fff8ed]" aria-label={label}>
     <source src={`${import.meta.env.BASE_URL}${video}`} type="video/mp4" />
    </video>}
    <details className="mt-3 text-sm">
     <summary className="cursor-pointer font-semibold">{soundPlay ? c[3] : swedish ? 'Läs förklaringen' : 'Read the instructions'}</summary>
     <p className="mt-2">{soundPlay
      ? c[12]
      : swedish
      ? 'Läs ledtråden och välj en bokstav. Finns bokstaven i ordet fylls alla rätta platser i. Vid en felgissning tappar blomman ett blad. När du hittar hela ordet kan du trycka på Nytt ord och spela igen.'
      : 'Read the clue and choose a letter. A correct guess fills every matching space. A wrong guess removes a petal. Once you find the word, choose New word to play again.'}</p>
    </details>
   </Dialog.Content>
  </Dialog.Portal>
 </Dialog.Root>;
}
