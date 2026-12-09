import { soundPlayDisplayName } from '@/content/soundPlayDisplayName';
import { useEffect, useState, type ReactElement } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import type { ContentLanguage } from '@/content/validation';
import { aboutGame } from '@/content/aboutGame';
import { SOUND_DEMO_STEP_MS, soundDemoCaptions } from '@/content/soundDemoCaptions';
import { overviewGuide } from '@/content/overviewGuide';
import { cancelSpeech, speakText } from '@/utils/speechHelper';
import { findReviewedGameMedia, reviewedGameMediaStatus } from '@/content/gameMedia';
import { ReviewedGameVideo } from './ReviewedGameVideo';

// The original MP4s have a video track only. Do not label them as dubbed or subtitled.
const mediaCopy = {
  "sv": [
    "Se hur Blomkampen fungerar",
    "Svenskt original · utan berättarröst",
    "Lokaliserad animation · ingen inspelad berättarröst",
    "Originalfilmen är på svenska. Berättarröst och undertexter saknas ännu."
  ],
  "en": [
    "See how Blomkampen works",
    "Swedish original · no narration",
    "Localised animation · no recorded narration",
    "The original video is in Swedish. Narration and subtitles are not available yet."
  ],
  "fi": [
    "Katso, miten Blomkampen toimii",
    "Ruotsinkielinen alkuperäinen · ei kertojaääntä",
    "Käännetty animaatio · ei tallennettua kertojaääntä",
    "Alkuperäinen video on ruotsinkielinen. Kertojaääntä ja tekstitystä ei vielä ole."
  ],
  "nb": [
    "Se hvordan Blomkampen fungerer",
    "Svensk original · uten fortellerstemme",
    "Lokalisert animasjon · uten innspilt fortellerstemme",
    "Originalfilmen er på svensk. Fortellerstemme og undertekster mangler foreløpig."
  ],
  "da": [
    "Se, hvordan Blomkampen fungerer",
    "Svensk original · uden fortællerstemme",
    "Lokaliseret animation · uden indtalt fortællerstemme",
    "Originalfilmen er på svensk. Fortællerstemme og undertekster mangler endnu."
  ],
  "de": [
    "So funktioniert Blomkampen",
    "Schwedisches Original · ohne Sprecherstimme",
    "Lokalisierte Animation · ohne aufgenommene Sprecherstimme",
    "Das Originalvideo ist auf Schwedisch. Sprecherstimme und Untertitel fehlen noch."
  ],
  "fr": [
    "Découvre Blomkampen",
    "Version originale suédoise · sans narration",
    "Animation localisée · sans narration enregistrée",
    "La vidéo originale est en suédois. La narration et les sous-titres ne sont pas encore disponibles."
  ],
  "es": [
    "Descubre cómo funciona Blomkampen",
    "Original en sueco · sin narración",
    "Animación localizada · sin narración grabada",
    "El vídeo original está en sueco. La narración y los subtítulos aún no están disponibles."
  ],
  "sr": [
    "Погледај како ради Blomkampen",
    "Шведски оригинал · без нарације",
    "Локализована анимација · без снимљене нарације",
    "Оригинални видео је на шведском. Нарација и титлови још нису доступни."
  ],
  "zh-Hans": [
    "看看 Blomkampen 怎么玩",
    "瑞典语原版 · 无旁白",
    "本地化动画 · 无录制旁白",
    "原版视频为瑞典语。目前尚无旁白和字幕。"
  ],
  "ja": [
    "Blomkampen の遊び方",
    "スウェーデン語の原版・ナレーションなし",
    "翻訳したアニメーション・録音したナレーションなし",
    "元の動画はスウェーデン語です。ナレーションと字幕はまだありません。"
  ],
  "ko": [
    "Blomkampen 하는 방법",
    "스웨덴어 원본 · 내레이션 없음",
    "현지화 애니메이션 · 녹음된 내레이션 없음",
    "원본 영상은 스웨덴어입니다. 내레이션과 자막은 아직 없습니다."
  ]
} satisfies Record<ContentLanguage,[string,string,string,string]>;
// The preserved original is not a verified all-mode introduction. Tell the
// viewer this separately from its language and missing narration.
const introPending: Record<ContentLanguage, string> = {
 sv: "Helhetsfilmen är ännu inte färdig.",
 en: "The complete introduction video is not ready yet.",
 fi: "Koko pelin esittelyvideo ei ole vielä valmis.",
 nb: "Den fullstendige introduksjonsfilmen er ikke ferdig ennå.",
 da: "Den samlede introduktionsfilm er endnu ikke klar.",
 de: "Das vollständige Einführungsvideo ist noch nicht fertig.",
 fr: "La vidéo de présentation complète n’est pas encore prête.",
 es: "El vídeo de introducción completo aún no está listo.",
 sr: "Комплетан уводни видео још није спреман.",
 "zh-Hans": "完整的游戏介绍视频尚未完成。",
 ja: "ゲーム全体の紹介動画はまだ完成していません。",
 ko: "전체 게임 소개 영상은 아직 준비되지 않았어요.",
};
export const originalDemoMediaStatus = (language: ContentLanguage) => mediaCopy[language][1];
export function demoMediaStatus(language: ContentLanguage, soundPlay = false, intro = false) {
 const reviewed = findReviewedGameMedia(language, intro ? 'intro' : soundPlay ? 'sound' : 'word');
 return reviewed ? reviewedGameMediaStatus(language) : [mediaCopy[language][soundPlay ? 2 : 1], ...(intro ? [introPending[language]] : [])].join(' · ');
}


const soundDemoCopy: Record<ContentLanguage | 'is' | 'it' | 'uk', string[]> = {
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
    "Lunta sataa",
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
    "太阳 升起",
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
    "とても 寒い",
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
    "두 어절"
  ]
};
const soundCopy = (language: ContentLanguage) => [soundPlayDisplayName(language), ...soundDemoCopy[language].slice(1)];
// Optional device-voice preview only. Recorded, independently reviewed audio remains a
// separate production asset; this feature never labels the device voice as a recording.
const playbackCopy = {
 sv:["Pausa","Spela","Spela från början","Berättarröst från enheten","Enhetens röst kunde inte spelas. Du kan fortsätta utan röst."],
 en:["Pause","Play","Play from the beginning","Narration using the device voice","The device voice could not play. You can continue without narration."],
 fi:["Tauko","Toista","Toista alusta","Kerronta laitteen äänellä","Laitteen ääntä ei voitu toistaa. Voit jatkaa ilman kerrontaa."],
 nb:["Pause","Spill av","Spill fra starten","Fortellerstemme fra enheten","Enhetsstemmen kunne ikke spilles av. Du kan fortsette uten fortellerstemme."],
 da:["Pause","Afspil","Afspil fra begyndelsen","Fortællerstemme fra enheden","Enhedens stemme kunne ikke afspilles. Du kan fortsætte uden fortællerstemme."],
 de:["Pause","Abspielen","Von Anfang an abspielen","Erzählung mit der Gerätestimme","Die Gerätestimme konnte nicht abgespielt werden. Du kannst ohne Erzählung fortfahren."],
 fr:["Pause","Lire","Reprendre depuis le début","Narration avec la voix de l’appareil","La voix de l’appareil n’a pas pu être lue. Tu peux continuer sans narration."],
 es:["Pausa","Reproducir","Reproducir desde el principio","Narración con la voz del dispositivo","No se pudo reproducir la voz del dispositivo. Puedes continuar sin narración."],
 sr:["Пауза","Пусти","Пусти од почетка","Нарација гласом уређаја","Глас уређаја није могао да се репродукује. Можеш да наставиш без нарације."],
 "zh-Hans":["暂停","播放","从头播放","使用设备语音旁白","无法播放设备语音。你可以继续观看无旁白版本。"],
 ja:["一時停止","再生","最初から再生","端末の音声によるナレーション","端末の音声を再生できませんでした。ナレーションなしで続けられます。"],
 ko:["일시 정지","재생","처음부터 재생","기기 음성으로 내레이션 듣기","기기 음성을 재생할 수 없어요. 내레이션 없이 계속 볼 수 있어요."]
} satisfies Record<ContentLanguage, readonly [string,string,string,string,string]>;

// A fixed scene is used only by the offline film exporter: no timers, controls or device speech.
export type SoundDemoScene = 0 | 1 | 2 | 3 | 4 | 5;
export function LocalSoundDemo({language, fixedScene}: {language: ContentLanguage; fixedScene?: SoundDemoScene}) {
 const c = soundCopy(language);
 const [pause,play,replay,deviceVoice,voiceUnavailable] = playbackCopy[language];
 const [currentStep, setStep] = useState(0);
 const step = fixedScene ?? currentStep;
 const [playing,setPlaying] = useState(true);
 const [narration,setNarration] = useState(false);
 const [voiceFailed,setVoiceFailed] = useState(false);
 const [restart,setRestart] = useState(0);
 useEffect(() => {
  if (!playing || fixedScene !== undefined) return;
  let active = true;
  let elapsed = false;
  let spoken = !narration;
  const advance = () => {
   if (!active || !elapsed || !spoken) return;
   if (step === 5) setPlaying(false);
   else setStep(s => s + 1);
  };
  const timer = setTimeout(() => { elapsed = true; advance(); }, SOUND_DEMO_STEP_MS);
  if (narration) {
   void speakText(soundDemoCaptions[language][step], language, {rate:0.85}).then(result => {
    if (!active) return;
    if (result !== "spoken") {
     setVoiceFailed(true);
     setPlaying(false);
     return;
    }
    spoken = true;
    advance();
   }, () => {
    if (active) { setVoiceFailed(true); setPlaying(false); }
   });
  }
  return () => {
   active = false;
   clearTimeout(timer);
   if (narration) cancelSpeech();
  };
 }, [language, step, playing, narration, restart, fixedScene]);
 const seek = (next:number) => {
  setStep(next);
  setVoiceFailed(false);
  setPlaying(true);
  setRestart(n => n + 1);
 };
 const words = c[13].split(' ');
 return <div className="aspect-video min-h-fit w-full rounded-xl bg-[#fff8ed] flex flex-col items-center justify-center gap-3 p-3 text-center" lang={language} data-demo-step={step} aria-label={c[0]}>
 <strong className="text-lg sm:text-2xl">{c[0]}</strong>
 <div className="flex flex-wrap justify-center gap-2 text-sm font-bold"><span className="rounded-full bg-purple-900 text-white px-3 py-2">⚙ {c[4]}</span><span className="rounded-full border border-amber-400 px-3 py-2">{c[5]} · {language}</span></div>
 <strong className="text-lg">{[c[6],c[8],c[7],c[9],c[8],c[11]][step]}</strong>
 {step === 0 ? <span className="rounded-full bg-orange-100 px-4 py-2">{c[0]} ▾</span> : step === 1 ? <span className="rounded-full bg-purple-100 px-4 py-2">{c[8]} ▾</span> : step === 2 ? <span className="rounded-full bg-blue-500 text-white px-5 py-2">🔊 {c[7]}</span> : step === 3 ? <span className="text-2xl font-bold">{c[13]}</span> : <><div className="flex flex-wrap justify-center gap-2 text-xl font-black">{words.map((word,i)=><span key={i} className={i%2 ? 'text-green-700' : 'text-purple-950'}>{word}</span>)}</div><strong>{c[14]}</strong>{step === 5 && <div className="flex gap-3" data-demo-result=""><span className="rounded-xl bg-green-200 px-4 py-2">✓ {c[10]}</span><span className="rounded-xl bg-cyan-200 px-4 py-2">{c[11]} 👉</span></div>}</>}
 <p data-demo-caption="" className="w-full rounded-lg bg-purple-950 px-3 py-2 text-sm leading-snug text-white sm:text-base">{soundDemoCaptions[language][step]}</p>
 {fixedScene === undefined && <>
 <div className="flex flex-wrap justify-center gap-1 items-center">{Array.from({length:6},(_,i)=><button key={i} type="button" aria-label={String(i+1)} aria-current={step===i} onClick={()=>seek(i)} className="grid min-h-11 min-w-11 place-items-center"><span aria-hidden="true" className={step===i?'h-3 w-3 rounded-full bg-purple-800':'h-3 w-3 rounded-full border border-purple-500'}/></button>)}</div>
 <div className="flex flex-wrap justify-center gap-2">
  <button type="button" className="min-h-11 rounded-lg border border-purple-300 px-3" onClick={()=>{setVoiceFailed(false);setPlaying(p=>!p)}}>{playing?pause:play}</button>
  <button type="button" className="min-h-11 rounded-lg border border-purple-300 px-3" onClick={()=>seek(0)}>{replay}</button>
  <button type="button" aria-pressed={narration} className="min-h-11 rounded-lg border border-purple-300 px-3 aria-pressed:bg-purple-200" onClick={()=>{setNarration(n=>!n);setVoiceFailed(false);setPlaying(true);setRestart(n=>n+1)}}>{deviceVoice}</button>
 </div>
 {voiceFailed && <p role="status" className="text-sm">{voiceUnavailable}</p>}
 </>}
 </div>;
}

export function wordGameDemoLabel(language: ContentLanguage, soundPlay = false) {
 if (soundPlay) { const c = soundCopy(language); return c[1].replace('%', c[0]); }
 return mediaCopy[language][0];
}

export function WordGameDemo({ language, children, soundPlay = false, intro = false }: { language: ContentLanguage; children: ReactElement; soundPlay?: boolean; intro?: boolean }) {
 const label = wordGameDemoLabel(language, soundPlay);
 const video = 'blomkampen-demo.mp4';
 const c = soundCopy(language);
 const reviewed = findReviewedGameMedia(language, intro ? 'intro' : soundPlay ? 'sound' : 'word');
 const description = reviewed ? reviewedGameMediaStatus(language) : soundPlay ? c[12] : mediaCopy[language][3];
 return <Dialog.Root>
  <Dialog.Trigger asChild>{children}</Dialog.Trigger>
  <Dialog.Portal>
   <Dialog.Overlay className="fixed inset-0 z-[22000] bg-purple-950/75" />
   <Dialog.Content lang={language} className="fixed left-1/2 top-1/2 z-[22001] max-h-[92dvh] w-[min(94vw,800px)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl bg-[#fff8ed] p-4 text-purple-950 shadow-2xl sm:p-6">
    <header className="mb-3 flex items-center justify-between gap-3">
     <Dialog.Title className="text-xl font-black sm:text-2xl">{label}</Dialog.Title>
     <Dialog.Close className="inline-flex shrink-0 items-center gap-2 min-h-11 rounded-full border border-purple-300 bg-white px-4 font-bold hover:bg-purple-100">
      <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>
      {c[2]}
     </Dialog.Close>
    </header>
    <Dialog.Description className="mb-2 text-sm">{description}</Dialog.Description>
    <p className="mb-2 text-sm font-semibold">{demoMediaStatus(language,soundPlay,intro)}</p>
    {reviewed ? <ReviewedGameVideo media={reviewed} label={label}/> : soundPlay ? <LocalSoundDemo key={language} language={language} /> : <video lang="sv" controls autoPlay playsInline preload="metadata" className="aspect-video w-full rounded-xl bg-[#fff8ed]" aria-label={label}>
     <source src={`${import.meta.env.BASE_URL}${video}`} type="video/mp4" />
    </video>}
    <details className="mt-3 text-sm">
     <summary className="cursor-pointer font-semibold">{c[3]}</summary>
     {intro ? <ul className="mt-2 list-disc space-y-2 pl-5">{overviewGuide[language].map((line,i)=><li key={i}>{line}</li>)}</ul> : <p className="mt-2">{soundPlay ? c[12] : aboutGame[language].sections[0][1]}</p>}
    </details>
   </Dialog.Content>
  </Dialog.Portal>
 </Dialog.Root>;
}
