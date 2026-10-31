import {useCallback,useEffect,useState} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import {ArrowLeft} from 'lucide-react';
import Keyboard,{type RowCount} from '@/components/Keyboard';
import LanguageFlagSelector from '@/components/LanguageFlagSelector';
import {isContentLanguage} from '@/content/languages';
import type {ContentLanguage} from '@/content/validation';
import {guessLetters} from '@/utils/gameLanguageRules';
import {nurserySongs,nurseryLetters,nurseryScriptLetters,isNurseryGapSolved,visibleNurseryLines,normalizeNursery} from '@/content/nursery/engine';
import {nurseryText} from '@/content/nursery/locale';

export default function NurseryRhymes(){
 const [params,setParams]=useSearchParams();
 const initial=params.get('lang');
 const [language,setLanguage]=useState<ContentLanguage>(isContentLanguage(initial)?initial:'sv');
 const songs=nurserySongs.filter(s=>s.language===language);
 const [songId,setSongId]=useState(songs[0]?.id??'');
 const song=songs.find(s=>s.id===songId)??songs[0];
 const [gapIndex,setGapIndex]=useState(0);
 const [guessed,setGuessed]=useState<Set<string>>(new Set());
 const [rows,setRows]=useState<RowCount>(3);
 const [feedback,setFeedback]=useState('');
 const t=(key:Parameters<typeof nurseryText>[1])=>nurseryText(language,key);
 const gap=song?.gaps[gapIndex];
 const solved=!!gap&&isNurseryGapSolved(gap,guessed);
 const completed=gapIndex+(solved?1:0);
 const finished=!!song&&completed>=song.gaps.length;
 const letters=nurseryLetters(gap?.answer??'');
 const correct=new Set(letters.filter(c=>guessed.has(c)));
 const unrevealed=Array.from(new Set(letters)).filter(c=>!guessed.has(c));
 const remaining=letters.filter(c=>!guessed.has(c)).length;
 const reset=()=>{setGapIndex(0);setGuessed(new Set());setFeedback('');};
 const changeLanguage=(next:ContentLanguage)=>{
  reset();setLanguage(next);setSongId(nurserySongs.find(s=>s.language===next)?.id??'');
  setParams({lang:next},{replace:true});
 };
 const guess=useCallback((raw:string)=>{
  if(!gap||solved)return;
  const letter=normalizeNursery(raw);
  if(Array.from(letter).length!==1||!/^\p{L}$/u.test(letter)||guessed.has(letter))return;
  const chosen=guessLetters(letter,language);
  const next=new Set([...guessed,...chosen]);
  setGuessed(next);
  setFeedback(isNurseryGapSolved(gap,next)?nurseryText(language,'right'):chosen.some(c=>letters.includes(c))?'':nurseryText(language,'try'));
 },[gap,solved,guessed,language,letters]);
 useEffect(()=>{
  const onKey=(event:KeyboardEvent)=>{
   if(event.isComposing||event.ctrlKey||event.metaKey||event.altKey||
    ['INPUT','TEXTAREA','SELECT','BUTTON'].includes((event.target as HTMLElement)?.tagName)||
    (event.target as HTMLElement)?.isContentEditable)return;
   if(/^\p{L}$/u.test(event.key)){event.preventDefault();guess(event.key);}
  };
  window.addEventListener('keydown',onKey);
  return ()=>window.removeEventListener('keydown',onKey);
 },[guess]);
 return <main className="min-h-dvh bg-gradient-to-b from-sky-50 via-white to-yellow-50 px-3 py-5 text-foreground sm:px-6">
  <div className="mx-auto max-w-4xl space-y-5">
   <Link to={`/?lang=${language}`} className="inline-flex min-h-11 items-center gap-3 rounded-xl border bg-white px-4 py-2 font-semibold">
    <ArrowLeft className="h-7 w-7 shrink-0" strokeWidth={3} aria-hidden="true"/>{t('back')}
   </Link>
   <header className="text-center"><p className="text-4xl" aria-hidden="true">🌷 🎶</p>
    <h1 className="mt-2 text-3xl font-black sm:text-4xl">{t('title')}</h1>
    <p className="mx-auto mt-2 max-w-xl">{t('instructions')}</p>
   </header>
   <div className="flex flex-wrap items-end justify-center gap-4">
    <LanguageFlagSelector language={language} onChange={changeLanguage} label={t('language')}/>
    <label className="flex max-w-full flex-col gap-1 font-semibold">{t('choose')}
     <select aria-label={t('choose')} value={song?.id??''} onChange={e=>{reset();setSongId(e.target.value);}}
       className="min-h-11 max-w-full rounded-xl border bg-white p-2 text-base">
      {songs.map(s=><option key={s.id} value={s.id}>{s.title}</option>)}
     </select>
    </label>
   </div>
   {song&&<section className="space-y-5">
    <div className="rounded-3xl border border-sky-200 bg-white p-4 shadow-sm sm:p-6">
     <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-lg font-bold">{song.title}</h2>
      <span className="text-sm tabular-nums">{t('progress')}: {completed} / {song.gaps.length}</span>
     </div>
     <progress className="mb-4 h-2 w-full accent-sky-700" max={song.gaps.length} value={completed} aria-label={t('progress')}/>
     <div data-testid="nursery-lyrics" aria-live="polite" lang={song.language} className="space-y-2 text-center text-lg font-semibold leading-relaxed sm:text-2xl">
      {visibleNurseryLines(song,completed).map((line,index)=>
       <p key={index} className="min-h-9 break-words">
        {line===null?<span data-testid={`blank-line-${index}`} aria-label={`${t('empty')} ${index+1}`}
          className="inline-block min-w-36 rounded-md border-b-4 border-dashed border-sky-500 bg-sky-50 px-3 py-1 text-sky-500" aria-live="off">＿＿＿＿＿＿</span>:line}
       </p>
      )}
     </div>
     <p className="mt-4 text-center text-xs text-muted-foreground">{t(song.rights==='original'?'original':'traditional')}</p>
    </div>
    {!finished&&gap&&<div className="space-y-4 text-center" aria-label={t('word')}>
     <h3 className="font-semibold">{t('word')} ({gapIndex+1}/{song.gaps.length})</h3>
     <div data-testid="nursery-current-word" lang={language} className="flex flex-wrap justify-center gap-1.5">
      {Array.from(normalizeNursery(gap.answer)).map((c,index)=>
       <span key={index} className="flex min-h-12 min-w-9 items-center justify-center rounded-lg border-b-4 border-sky-500 bg-white px-1 text-2xl font-black">
        {!/\p{L}/u.test(c)||guessed.has(c)?c:'＿'}
       </span>)}
     </div>
     <p role="status" className="min-h-6 text-sm">{feedback}</p>
     {solved?<button type="button" className="min-h-12 rounded-2xl bg-sky-700 px-8 py-3 text-xl font-bold text-white"
       onClick={()=>{setGapIndex(i=>i+1);setGuessed(new Set());setFeedback('');}}>{t('next')} →</button>:
      <>
       <Keyboard language={language} extraScriptLetters={nurseryScriptLetters(language)}
        guessedLetters={guessed} correctLetters={correct} onGuess={guess} disabled={false}
        letterSize={1} rowCount={rows} onRowCountChange={setRows} userSetRowCount={false}/>
       {remaining>=2&&<button type="button" className="min-h-11 rounded-xl border bg-white px-4 py-2"
         onClick={()=>guess(unrevealed[0])}>{t('reveal')}</button>}
      </>}
    </div>}
    {finished&&<p role="status" className="text-center text-2xl font-black text-sky-800">{t('done')} 🎉</p>}
    <div className="text-center"><button type="button" onClick={reset} className="min-h-11 rounded-xl border bg-white px-5 py-2 font-semibold">↻ {t('again')}</button></div>
   </section>}
  </div>
 </main>;
}
