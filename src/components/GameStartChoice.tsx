import { soundPlayDisplayName } from '@/content/soundPlayDisplayName';
import { useEffect, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import posterSv from '@/assets/om-spelet/om-sv-start-film.webp';
import posterEn from '@/assets/om-spelet/om-en-start-film.webp';
import teacherPosterSv from '@/assets/om-spelet/om-sv-start-teacher.webp';
import teacherPosterEn from '@/assets/om-spelet/om-en-start-teacher.webp';
import { WordGameDemo, wordGameDemoLabel } from './WordGameDemo';
import type { ContentLanguage } from '@/content/validation';
import { languageOption } from '@/content/languages';
import PoleFlag from './PoleFlag';

export type StartGame = 'word' | 'sound' | 'beginner';
export const START_CHOICE_KEY = 'blomkampen.startChoice.v1';
type Copy = { title: string; description: string; young: string; older: string; soundHelp: string; word: string; wordHelp: string; suggested: string; remember: string };
const copies: Record<string, Copy> = {
  sv: { title: 'Hur gammal är du?', description: 'Välj hur du vill börja. Du kan alltid byta spel i kategorimenyn.', young: 'Under 7 år', older: '7 år eller äldre', soundHelp: 'Lyssna och välj. Börja med enklare lekar.', word: 'Blomkampen Lätt', wordHelp: 'Gissa ord med bokstäver.', suggested: 'Förslag för dig', remember: 'Visa inte igen på den här enheten' },
  en: { title: 'How old are you?', description: 'Choose where to start. You can always switch games in the category menu.', young: 'Under 7', older: '7 or older', soundHelp: 'Listen and choose. Start with easier activities.', word: 'Bloombattle Easy', wordHelp: 'Guess words with letters.', suggested: 'Suggested for you', remember: 'Don’t show this again on this device' },
  fi: { title: 'Kuinka vanha olet?', description: 'Valitse peli. Voit vaihtaa peliä luokkavalikosta.', young: 'Alle 7 vuotta', older: '7 vuotta tai vanhempi', soundHelp: 'Kuuntele ja valitse. Aloita helpoista leikeistä.', word: 'Blomkampen – Helppo', wordHelp: 'Arvaa sanoja kirjaimilla.', suggested: 'Ehdotus sinulle', remember: 'Muista pelivalintani tällä laitteella' },
  nb: { title: 'Hvor gammel er du?', description: 'Velg hvor du vil begynne. Du kan bytte spill i kategorimenyen.', young: 'Under 7 år', older: '7 år eller eldre', soundHelp: 'Lytt og velg. Begynn med enklere leker.', word: 'Blomkampen – Lett', wordHelp: 'Gjett ord med bokstaver.', suggested: 'Forslag til deg', remember: 'Husk spillvalget mitt på denne enheten' },
  da: { title: 'Hvor gammel er du?', description: 'Vælg, hvor du vil begynde. Du kan skifte spil i kategorimenuen.', young: 'Under 7 år', older: '7 år eller ældre', soundHelp: 'Lyt og vælg. Begynd med lettere lege.', word: 'Blomkampen – Let', wordHelp: 'Gæt ord med bogstaver.', suggested: 'Forslag til dig', remember: 'Husk mit spilvalg på denne enhed' },
  es: { title: '¿Cuántos años tienes?', description: 'Elige cómo empezar. Puedes cambiar de juego en el menú de categorías.', young: 'Menos de 7 años', older: '7 años o más', soundHelp: 'Escucha y elige. Empieza con actividades más fáciles.', word: 'Blomkampen – Fácil', wordHelp: 'Adivina palabras con letras.', suggested: 'Sugerencia para ti', remember: 'Recordar mi juego en este dispositivo' },
  fr: { title: 'Quel âge as-tu ?', description: 'Choisis comment commencer. Tu peux changer de jeu dans le menu des catégories.', young: 'Moins de 7 ans', older: '7 ans ou plus', soundHelp: 'Écoute et choisis. Commence par des jeux plus faciles.', word: 'Blomkampen – Facile', wordHelp: 'Devine des mots avec des lettres.', suggested: 'Suggestion pour toi', remember: 'Mémoriser mon jeu sur cet appareil' },
  de: { title: 'Wie alt bist du?', description: 'Wähle, wie du beginnen möchtest. Du kannst das Spiel im Kategorienmenü wechseln.', young: 'Unter 7 Jahre', older: '7 Jahre oder älter', soundHelp: 'Höre zu und wähle. Beginne mit leichteren Spielen.', word: 'Blomkampen – Leicht', wordHelp: 'Errate Wörter mit Buchstaben.', suggested: 'Vorschlag für dich', remember: 'Meine Spielauswahl auf diesem Gerät merken' },
  sr: { title: 'Колико имаш година?', description: 'Изабери како желиш да почнеш. Игру можеш променити у менију категорија.', young: 'Мање од 7 година', older: '7 година или више', soundHelp: 'Слушај и изабери. Почни лакшим играма.', word: 'Blomkampen – Лако', wordHelp: 'Погађај речи помоћу слова.', suggested: 'Предлог за тебе', remember: 'Запамти мој избор игре на овом уређају' },
  'zh-Hans': { title: '你几岁？', description: '选择想玩的游戏。你可以随时在类别菜单中切换。', young: '未满7岁', older: '7岁及以上', soundHelp: '听一听，选一选。从简单的游戏开始。', word: 'Blomkampen – 简单', wordHelp: '选择字符来猜词。', suggested: '推荐给你', remember: '在此设备上记住我的游戏选择' },
  ja: { title: 'なんさいですか？', description: 'はじめるゲームをえらぼう。カテゴリーのメニューでいつでもかえられるよ。', young: '7さいみまん', older: '7さいいじょう', soundHelp: 'きいて、えらぼう。やさしいあそびからはじめよう。', word: 'Blomkampen – かんたん', wordHelp: 'もじをえらんで、ことばをあてよう。', suggested: 'おすすめ', remember: 'このたんまつでゲームのえらびかたをおぼえる' },
  ko: { title: '몇 살인가요?', description: '시작할 게임을 골라요. 분류 메뉴에서 언제든 바꿀 수 있어요.', young: '7세 미만', older: '7세 이상', soundHelp: '듣고 골라요. 쉬운 놀이부터 시작해요.', word: 'Blomkampen – 쉬움', wordHelp: '글자를 골라 낱말을 맞혀요.', suggested: '추천해요', remember: '이 기기에서 선택한 게임 기억하기' },
};

/** Under 7 the word game is the one with three-letter words, where that game is reviewed. */
const beginnerCopies: Partial<Record<ContentLanguage, [name: string, help: string]>> = {
  sv: ['Blomkampen för nybörjare', 'Ord med tre bokstäver och få val.'],
  en: ['Bloombattle for beginners', 'Three-letter words and few choices.'],
};

/** Two films, playable here without leaving the choice: one for everybody and one for teachers. */
type Film = { video: string; poster: string; title: string; help: string };
const films: Partial<Record<ContentLanguage, Film[]>> = {
  sv: [{ video: 'sa-fungerar-spelet-sv.mp4', poster: posterSv, title: 'Se filmen först', help: 'Så spelar du' },
    { video: 'lararfilm-sv.mp4', poster: teacherPosterSv, title: 'För lärare', help: 'Dela glosor och övningar' }],
  en: [{ video: 'sa-fungerar-spelet-en.mp4', poster: posterEn, title: 'Watch the film first', help: 'How to play' },
    { video: 'lararfilm-en.mp4', poster: teacherPosterEn, title: 'For teachers', help: 'Share words and activities' }],
};
function StartFilms({ films }: { films: Film[] }) {
  const [playing, setPlaying] = useState<Film | null>(null);
  return <div className="mb-5">
    {playing && <video key={playing.video} controls autoPlay playsInline aria-label={playing.title} poster={playing.poster}
      src={`${import.meta.env.BASE_URL}${playing.video}`} className="mb-3 aspect-video w-full rounded-2xl bg-[#fff8ed]" />}
    <div className="grid grid-cols-2 gap-3 sm:gap-4">
      {films.map(film => <button key={film.video} type="button" data-start-film={film.video} aria-pressed={playing === film} onClick={() => setPlaying(film)}
        className="flex flex-col items-center overflow-hidden rounded-3xl border-[3px] border-purple-100 bg-white p-2.5 text-center shadow-sm sm:flex-row sm:gap-3 sm:text-left hover:border-purple-300 aria-pressed:border-purple-500 focus-visible:outline focus-visible:outline-4 focus-visible:outline-purple-500 sm:p-3">
        <span className="relative block aspect-video w-full shrink-0 overflow-hidden rounded-2xl sm:w-36">
          <img src={film.poster} alt="" className="h-full w-full object-cover" />
          <span aria-hidden="true" className="absolute inset-x-0 bottom-1.5 grid place-items-center sm:bottom-2">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-purple-800 text-white shadow-lg"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5v14l11-7z" fill="currentColor" /></svg></span>
          </span>
        </span>
        <span className="mt-2 block sm:mt-0"><strong className="block text-lg leading-tight">{film.title}</strong><span className="mt-0.5 block text-base leading-snug">{film.help}</span></span>
      </button>)}
    </div>
  </div>;
}

export function readStartChoice(): StartGame | null {
  try {
    const value = sessionStorage.getItem(START_CHOICE_KEY) ?? localStorage.getItem(START_CHOICE_KEY);
    return value === 'word' || value === 'sound' || value === 'beginner' ? value : null;
  } catch { return null; }
}

/** Already set by the country. The names are written in their own language, so everybody finds theirs. */
function StartLanguage({ language, onLanguage }: { language: ContentLanguage; onLanguage: (language: ContentLanguage) => void }) {
  return <div role="group" aria-label={language === 'sv' ? 'Språk' : 'Language'} className="mx-auto mb-4 flex w-max max-w-full gap-1 rounded-full border-2 border-purple-200 bg-white p-1">
    {(['sv', 'en'] as const).map(code => <button key={code} type="button" lang={code} data-start-language={code}
      aria-pressed={language === code} onClick={() => { if (language !== code) onLanguage(code); }}
      className="flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-base font-extrabold sm:gap-2 sm:px-3.5 sm:text-lg text-purple-950 aria-pressed:bg-purple-800 aria-pressed:text-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-purple-400">
      <span aria-hidden="true" className="inline-flex"><PoleFlag countryCode={languageOption(code).countryCode} style={{ width: '2.04em', height: '1.56em' }} /></span>{languageOption(code).name}
    </button>)}
  </div>;
}

export default function GameStartChoice({ language, onLanguage, onChoose, onOpenChange }: {
  language: ContentLanguage;
  onLanguage?: (language: ContentLanguage) => void;
  onChoose: (game: StartGame) => void;
  onOpenChange: (open: boolean) => void;
}) {
  const [open, setOpen] = useState(() => !readStartChoice());
  const [age, setAge] = useState<'young' | 'older' | null>(null);
  const [remember, setRemember] = useState(false);
  const initialized = useRef(false);
  const firstAge = useRef<HTMLButtonElement>(null);
  const chooseRef = useRef(onChoose);
  chooseRef.current = onChoose;
  const copy = copies[language] ?? copies.en;
  const film = films[language];
  const beginner = age === 'young' ? beginnerCopies[language] : undefined;
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    const saved = readStartChoice();
    if (saved) chooseRef.current(saved);
  }, []);
  useEffect(() => { onOpenChange(open); }, [open, onOpenChange]);
  const choose = (game: StartGame) => {
    try {
      sessionStorage.setItem(START_CHOICE_KEY, game);
      if (remember) localStorage.setItem(START_CHOICE_KEY, game);
      else localStorage.removeItem(START_CHOICE_KEY);
    } catch { /* A blocked preference store must not prevent playing. */ }
    onChoose(game);
    setOpen(false);
  };
  return <Dialog.Root open={open} onOpenChange={setOpen}>
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-[21000] bg-[#fff8e7]/90 backdrop-blur-sm" />
      <Dialog.Content lang={language} onOpenAutoFocus={event => { event.preventDefault(); firstAge.current?.focus(); }} className="fixed left-1/2 top-1/2 z-[21001] max-h-[90dvh] w-[min(94vw,720px)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl border-2 border-purple-100 bg-[#fffdf5] p-5 text-center text-purple-950 shadow-xl sm:p-8 [@media(min-width:1024px)_and_(min-height:600px)_and_(orientation:landscape)]:[zoom:1.25] [@media(min-width:1024px)_and_(min-height:600px)_and_(orientation:landscape)]:max-h-[72dvh]">
        {onLanguage && <StartLanguage language={language} onLanguage={onLanguage} />}
        {film && <StartFilms key={language} films={film} />}
        <Dialog.Title className="text-2xl font-black sm:text-3xl">{copy.title}</Dialog.Title>
        <Dialog.Description className="mx-auto mt-3 max-w-lg text-base leading-relaxed">{copy.description}</Dialog.Description>
        <div className="my-5 flex flex-wrap justify-center gap-3">
          <button ref={firstAge} type="button" aria-pressed={age === 'young'} onClick={() => setAge('young')} className="min-h-12 rounded-2xl border-2 border-purple-200 bg-white px-5 py-3 font-bold aria-pressed:border-purple-600 aria-pressed:bg-purple-100">{copy.young}</button>
          <button type="button" aria-pressed={age === 'older'} onClick={() => setAge('older')} className="min-h-12 rounded-2xl border-2 border-purple-200 bg-white px-5 py-3 font-bold aria-pressed:border-purple-600 aria-pressed:bg-purple-100">{copy.older}</button>
        </div>
        <div className={film ? "grid grid-cols-2 gap-3 sm:gap-4" : "grid gap-4 sm:grid-cols-2"}>
          {(['sound', beginner ? 'beginner' : 'word'] as const).map(game => {
            const suggested = age === (game === 'word' ? 'older' : 'young');
            return <button key={game} type="button" data-start-game={game} data-recommended={suggested} onClick={() => choose(game)} className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-3xl border-[3px] border-purple-100 bg-white p-3 sm:p-5 shadow-sm hover:border-purple-400 data-[recommended=true]:border-emerald-600 data-[recommended=true]:bg-emerald-50">
              <span aria-hidden="true" className="text-4xl">{game === 'sound' ? '👂' : '🌸'}</span>
              <strong className="text-xl">{game === 'sound' ? soundPlayDisplayName(language) : beginner?.[0] ?? copy.word}</strong>
              <span>{game === 'sound' ? copy.soundHelp : beginner?.[1] ?? copy.wordHelp}</span>
              {suggested && <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-bold text-emerald-900">{copy.suggested}</span>}
            </button>;
          })}
        </div>
        {!film && <WordGameDemo language={language}>
          <button type="button" className="mt-4 min-h-11 rounded-xl border border-purple-300 bg-white px-4 py-2 font-bold text-purple-900 hover:bg-purple-50">
            {wordGameDemoLabel(language)}
          </button>
        </WordGameDemo>}
        <label className="mt-5 flex min-h-11 cursor-pointer items-center justify-center gap-3 text-sm font-semibold">
          <input type="checkbox" checked={remember} onChange={event => setRemember(event.target.checked)} className="h-5 w-5" />
          {copy.remember}
        </label>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
