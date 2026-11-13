import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import FlowerDisplay from '@/components/FlowerDisplay';
import WordDisplay from '@/components/WordDisplay';
import {ArrowLeft} from 'lucide-react';
import Keyboard,{type RowCount} from '@/components/Keyboard';
import LanguageFlagSelector from '@/components/LanguageFlagSelector';
import {isContentLanguage} from '@/content/languages';
import type {ContentLanguage} from '@/content/validation';
import {guessLetters} from '@/utils/gameLanguageRules';
import {birthdaySongs,birthdayClues,birthdayScriptLetters,puzzleTokens,isSolved,collectedLines,lettersOf,normalise} from '@/content/birthday/engine';
import {birthdayText} from '@/content/birthday/locale';

export default function BirthdaySongs(){
 const [params,setParams]=useSearchParams();
 const initial=params.get('lang');
 const [language,setLanguage]=useState<ContentLanguage>(isContentLanguage(initial)?initial:'sv');
 const initialHint=params.get('hint');
 const [hintLanguage,setHintLanguage]=useState<ContentLanguage>(isContentLanguage(initialHint)?initialHint:language);
 const choices=birthdaySongs.filter(s=>s.language===language);
 const [songId,setSongId]=useState(choices[0]?.id??'');
 const song=choices.find(s=>s.id===songId)??choices[0];
 const [round,setRound]=useState(0),[guessed,setGuessed]=useState<Set<string>>(new Set());
 const [name,setName]=useState('Alex'),[rows,setRows]=useState<RowCount>(3);
 const [picture,setPicture]=useState(false),[feedback,setFeedback]=useState(''),[audioError,setAudioError]=useState(false);
 const audioRef=useRef<HTMLAudioElement>(null);
 const t=(key:Parameters<typeof birthdayText>[1])=>birthdayText(language,key);
 const tokens=useMemo(()=>song?puzzleTokens(song):[],[song]);
 const token=tokens[round];
 const lineIndex=song?.lines.findIndex(line=>line.includes(token))??-1;
 const currentLine=song?.lines[lineIndex]??[];
 // Clips must match the displayed line exactly; never substitute spoken audio.
 const lineClip=(song as typeof song & {lineAudio?:{url:string;credit:string;license:string}[]})?.lineAudio?.[lineIndex];
 const lineAudioRef=useRef<HTMLAudioElement>(null);
 useEffect(()=>{setAudioError(false);return()=>{lineAudioRef.current?.pause();};},[song?.id,round]);
 const support={
 sv:['Lyssna på sångraden','Sångljud saknas för denna rad.'],
 en:['Listen to the song line','Singing audio is not available for this line.'],
 es:['Escuchar el verso','Este verso aún no tiene audio cantado.'],
 fr:['Écouter le vers','Le chant de ce vers n’est pas encore disponible.'],
 de:['Liedzeile anhören','Für diese Zeile ist noch keine Gesangsaufnahme verfügbar.'],
 sr:['Слушај стих','Снимак певања овог стиха још није доступан.'],
 'zh-Hans':['听这一句歌','这一句暂时没有演唱音频。'],
 ko:['이 소절 듣기','이 소절의 노래 음원은 아직 없어요.'],
 ja:['この歌詞を聴く','この歌詞の歌声はまだありません。'],
 }[hintLanguage];
 const solved=!!token&&isSolved(token,guessed);
 const completed=round+(solved?1:0);
 const finished=!!tokens.length&&completed===tokens.length;
 const correctLetters=new Set(lettersOf(token?.text??'').filter(c=>guessed.has(c)));
 const visible=song?collectedLines(song,completed,name.trim()||'Alex'):[];
 const clue=token?.concept?birthdayClues[token.concept]:undefined;
 const reset=()=>{audioRef.current?.pause();lineAudioRef.current?.pause();setRound(0);setGuessed(new Set());setFeedback('');setAudioError(false);};
 const changeLanguage=(l:ContentLanguage)=>{reset();setLanguage(l);setSongId(birthdaySongs.find(s=>s.language===l)?.id??'');setParams({lang:l,hint:hintLanguage},{replace:true});};
 const guess=useCallback((raw:string)=>{
   if(!token||solved)return;
   const letter=normalise(raw);
   if(Array.from(letter).length!==1||!/^\p{L}$/u.test(letter)||guessed.has(letter))return;
   const added=guessLetters(letter,language);
   setGuessed(prev=>new Set([...prev,...added]));
   setFeedback(birthdayText(language,added.some(c=>lettersOf(token.text).includes(c))?'correct':'wrong'));
 },[token,solved,guessed,language]);
 useEffect(()=>{
   const keydown=(event:KeyboardEvent)=>{
     if(event.isComposing||event.ctrlKey||event.metaKey||event.altKey||['INPUT','TEXTAREA','SELECT','BUTTON'].includes((event.target as HTMLElement)?.tagName)|| (event.target as HTMLElement)?.isContentEditable)return;
     if(/^[\p{L}]$/u.test(event.key)){event.preventDefault();guess(event.key);}
   };
   window.addEventListener('keydown',keydown);return()=>window.removeEventListener('keydown',keydown);
 },[guess]);
 const unrevealed=token?Array.from(new Set(lettersOf(token.text))).filter(c=>!guessed.has(c)):[];
 const remainingCells=token?lettersOf(token.text).filter(c=>!guessed.has(c)).length:0;
 return <main className="min-h-dvh bg-background px-3 py-5 text-foreground sm:px-6">
  <div className="mx-auto max-w-4xl space-y-5">
   <Link to={`/?lang=${language}`} className="inline-flex min-h-11 max-w-full items-center gap-3 rounded-xl border bg-white px-4 py-2 font-semibold"><ArrowLeft className="h-7 w-7 shrink-0" strokeWidth={3} aria-hidden="true"/><span>{t('back')}</span></Link>
   <header className="text-center"><h1 className="text-xl font-black sm:text-2xl">{t('title')}</h1><p className="mx-auto mt-2 max-w-xl text-base">{t('instructions')}</p></header>
   <div className="flex flex-wrap justify-center gap-4">
    <LanguageFlagSelector language={language} onChange={changeLanguage} label={t('language')}/>
    <LanguageFlagSelector language={hintLanguage} onChange={l=>{setHintLanguage(l);setParams({lang:language,hint:l},{replace:true});}} label={t('hintLanguage')}/>
   </div>
   {!song?<p role="status" className="rounded-2xl border bg-white p-6 text-center">{t('unavailable')}</p>:<>
    <div className="flex flex-wrap items-end justify-center gap-3">
     <label className="flex min-w-0 max-w-full flex-col gap-1 font-semibold">{t('choose')}<select value={song.id} onChange={e=>{reset();setSongId(e.target.value);}} className="min-h-11 max-w-full rounded-xl border bg-white p-2 text-base">{choices.map(s=><option value={s.id} key={s.id}>{s.title} · {s.variant}</option>)}</select></label>
     {song.lines.flat().some(w=>w.name)&&<label className="flex flex-col gap-1 font-semibold">{t('name')}<input value={name} onChange={e=>setName(e.target.value)} maxLength={30} className="min-h-11 w-40 rounded-xl border bg-white px-3" autoComplete="off"/></label>}
    </div>
    {!finished&&token&&<section className="space-y-4 text-center" aria-label={t('word')}>
     <p className="font-semibold">{t('word')} {round+1} / {tokens.length}</p>
     <div className="mx-auto max-w-xl rounded-3xl border-2 border-sky-200 bg-sky-100/40 p-4 shadow-sm">
      <p lang={song.language} className="break-words text-xl font-bold leading-relaxed sm:text-2xl" data-testid="song-line">
       {currentLine.map((word,i)=><span key={i}>{i>0&&song.language!=='zh-Hans'?' ':''}{word===token?<span className="rounded-lg bg-amber-100 px-2 text-primary">{solved?word.text:'____'}</span>:word.name?(name.trim()||'Alex'):word.text}</span>)}
      </p>
      {lineClip?<div className="mt-3">
       <p className="font-semibold">{support[0]}</p>
       <audio key={song.id+':'+lineIndex} ref={lineAudioRef} controls preload="none" src={lineClip.url} aria-label={support[0]} className="mx-auto mt-2 max-w-full" onError={()=>setAudioError(true)}/>
       <p className="mt-1 text-xs">{lineClip.credit} · {lineClip.license}</p>
       {audioError&&<p role="alert">{t('audioError')}</p>}
      </div>:<p className="mt-2 text-sm text-muted-foreground" lang={hintLanguage}>{support[1]}</p>}
     </div>
     {clue&&<div className="mx-auto max-w-xl rounded-3xl border-2 border-sky-200 bg-sky-100/40 p-4"><button type="button" aria-pressed={picture} onClick={()=>setPicture(p=>!p)} className="mb-2 min-h-11 rounded-xl border border-amber-200 bg-white px-3 font-semibold">{picture?t('picture'):t('hint')} ↔</button><p lang={picture?undefined:hintLanguage} className={picture?'text-3xl':'text-lg'}>{picture?clue.picture:clue.direct[hintLanguage]}</p></div>}
     <div className="flex justify-center"><FlowerDisplay wrongGuesses={0} maxWrong={6} gameWon={solved} scale={0.55}/></div>
     <div data-testid="current-word" lang={song.language}><WordDisplay language={song.language} word={normalise(token.text)} guessedLetters={guessed} gameOver={solved}/></div>
     <p role="status" className="min-h-6 text-sm">{feedback}</p>
     {solved?<button type="button" className="min-h-12 rounded-2xl bg-primary px-8 py-3 text-xl font-bold text-white" onClick={()=>{setRound(r=>r+1);setGuessed(new Set());setFeedback('');}}>{t('next')} →</button>:<>
      <Keyboard extraScriptLetters={birthdayScriptLetters(song.language)} language={song.language} guessedLetters={guessed} correctLetters={correctLetters} onGuess={guess} disabled={false} letterSize={1} rowCount={rows} onRowCountChange={setRows} userSetRowCount={false}/>
      {remainingCells>=2&&<button type="button" className="min-h-11 rounded-xl border bg-white px-4" onClick={()=>guess(unrevealed[0])}>{t('reveal')}</button>}
     </>}
    </section>}
    <section className="rounded-3xl border border-amber-200 bg-white p-4 shadow-sm sm:p-6" aria-label={t('progress')}>
     <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="font-bold">{finished?t('done'):t('progress')}</h2><span className="text-sm tabular-nums">{completed} / {tokens.length}</span></div>
     <progress className="mb-4 h-2 w-full accent-amber-400" value={completed} max={tokens.length} aria-label={t('progress')}/>
     <div aria-live="polite" aria-atomic="true" data-testid="collected-song" lang={song.language} className="min-h-16 whitespace-pre-wrap break-words text-center text-2xl font-bold leading-relaxed sm:text-3xl">{visible.length?visible.join('\n'):<span className="text-base font-normal text-muted-foreground">{t('empty')}</span>}</div>
    </section>
    {finished&&song.audio&&<section className="rounded-2xl bg-white p-4 text-center"><h2 className="font-bold">{t('audio')}</h2><audio ref={audioRef} controls src={song.audio.url} className="mx-auto mt-3 max-w-full" onError={()=>setAudioError(true)}/><p className="mt-2 text-xs">{song.audio.credit} · {song.audio.license}</p>{audioError&&<p role="alert">{t('audioError')}</p>}</section>}
    <div className="text-center"><button type="button" className="min-h-11 rounded-xl border bg-white px-5 py-2 font-semibold" onClick={reset}>↻ {t('again')}</button></div>
   </>}
  </div>
 </main>;
}
