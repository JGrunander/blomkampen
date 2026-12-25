import {useState,useEffect} from 'react';
import type {ContentLanguage} from '@/content/validation';
import {publishedWords} from '@/content/runtime';
import {gameText} from '@/content/gameLocale';
import {alphabetFor} from '@/utils/gameLanguageRules';
import ScriptKeyboard from './ScriptKeyboard';
import {useGuessFeedback} from '@/hooks/useGuessFeedback';

// Both layouts contain the same answer-independent keys. Korean keys are complete
// syllables; Chinese keys cover the published bank, rather than the current word.
const palettes=Object.fromEntries(['zh-Hans','ko'].map(l=>[l,Array.from(new Set(publishedWords(l as ContentLanguage).flatMap(w=>Array.from(w.word)).filter(c=>/\p{L}/u.test(c))))]));
const kanaKeyboard=Array.from('ぬふあうえおやゆよわほへたていすかんなにらせちとしはきくまのりれけむつさそひこみもねるめろを');
const koreanInitialOrder=[7,8,12,13,3,4,0,1,9,10,6,2,11,5,18,15,16,14,17];
export function scriptKeys(language:ContentLanguage,layout:'alphabetical'|'keyboard',extraLetters:string[]=[]){
 const letters=language==='ja'
  ? Array.from(alphabetFor('ja'))
  : Array.from(new Set([...(palettes[language]??[]),...extraLetters])).filter(character =>
    language==='ko' ? /^[가-힣]$/u.test(character) : /^[\u3400-\u9fff]$/u.test(character)
  );
 if(language==='ja')return layout==='alphabetical'?letters:[...kanaKeyboard.filter(c=>letters.includes(c)),...letters.filter(c=>!kanaKeyboard.includes(c))];
 if(language==='ko')return letters.sort((a,b)=>layout==='alphabetical'?a.localeCompare(b,'ko'):
 koreanInitialOrder.indexOf(Math.floor((a.charCodeAt(0)-0xAC00)/588))-koreanInitialOrder.indexOf(Math.floor((b.charCodeAt(0)-0xAC00)/588))||a.localeCompare(b,'ko'));
 // Chinese has no alphabet: use pronunciation order and stroke order as two
 // predictable game-key layouts. This is not an operating-system input method.
 return letters.sort(new Intl.Collator(layout==='alphabetical'?'zh-Hans-u-co-pinyin':'zh-Hans-u-co-stroke').compare);
}
type Props={newWordControl?:React.ReactNode;extraLetters?:string[];language:ContentLanguage;onGuess:(c:string)=>void;disabled:boolean;guessedLetters:Set<string>;correctLetters:Set<string>;letterSize:number;rowCount:number};
export default function CharacterInput({newWordControl,extraLetters,language,onGuess,disabled,guessedLetters,correctLetters,letterSize,rowCount}:Props){
 const feedback=useGuessFeedback(language,guessedLetters,correctLetters);
 const [layout,setLayout]=useState<'alphabetical'|'keyboard'>('alphabetical');

 const letters=scriptKeys(language,'alphabetical',extraLetters);
 const [page,setPage]=useState(0);
 const pageSize=48;
 const pageCount=Math.ceil(letters.length/pageSize);
 const safePage=Math.min(page,pageCount-1);
 const visibleLetters=letters.slice(safePage*pageSize,(safePage+1)*pageSize);
 useEffect(()=>setPage(0),[language]);
 const navigation={ja:['前の文字','次の文字'],ko:['이전 글자','다음 글자'],'zh-Hans':['上一组字','下一组字']}[language]??['Previous','Next'];
 const rows=Array.from({length:rowCount},(_,i)=>{
 const start=i*Math.floor(visibleLetters.length/rowCount)+Math.min(i,visibleLetters.length%rowCount);
 return visibleLetters.slice(start,start+Math.floor(visibleLetters.length/rowCount)+(i<visibleLetters.length%rowCount?1:0));
 });
 const alphaLabel=language==='ko'?'가나다':language==='ja'?'あいうえお':'拼音顺序';
 const keyboardLabel=gameText(language,'Tangentbord','Keyboard','Тастатура');
 const sizes=['w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12 lg:w-14 lg:h-14 text-base sm:text-lg md:text-xl lg:text-2xl','w-11 h-11 sm:w-12 sm:h-12 md:w-14 md:h-14 lg:w-16 lg:h-16 text-lg sm:text-xl md:text-2xl lg:text-3xl','w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 lg:w-18 lg:h-18 text-xl sm:text-2xl md:text-3xl lg:text-4xl','w-14 h-14 sm:w-16 sm:h-16 md:w-18 md:h-18 lg:w-20 lg:h-20 text-2xl sm:text-3xl md:text-4xl lg:text-5xl','w-16 h-16 sm:w-18 sm:h-18 md:w-20 md:h-20 lg:w-24 lg:h-24 text-3xl sm:text-4xl md:text-5xl lg:text-6xl'];
 return <div className="w-full min-w-0 rounded-xl sm:rounded-3xl bg-gradient-to-b from-muted/30 to-muted/10 px-1 sm:px-3 py-2 sm:py-3 space-y-2" data-testid="character-input">
 {feedback.descriptions}
 <div className={`${newWordControl ? "main-keyboard-controls " : ""}flex max-w-full items-center justify-center gap-1.5`}><button type="button" onClick={()=>{setPage(0);setLayout(v=>v==='alphabetical'?'keyboard':'alphabetical');}} aria-label={alphaLabel+' ↔ '+keyboardLabel} aria-pressed={layout==='keyboard'} className="flex items-center gap-1 rounded-xl border-2 border-primary/30 bg-white/80 px-3 py-2 shadow-md"><span className={layout==='alphabetical'?'rounded-lg bg-[#00a651] px-2 py-0.5 font-bold text-white':'text-foreground/40'}>{alphaLabel}</span><span>↔</span><span className={layout==='keyboard'?'rounded-lg bg-[#00a651] px-2 py-0.5 font-bold text-white':'text-foreground/40'}>{keyboardLabel}</span></button>{newWordControl}</div>
 {layout==='keyboard' ? <ScriptKeyboard {...{language,letters,onGuess,disabled,guessedLetters,correctLetters,letterSize}}/> : <>
 {pageCount>1&&<div className="flex justify-center items-center gap-3" data-testid="character-pages">
 <button type="button" aria-label={navigation[0]} disabled={safePage===0} onClick={()=>setPage(p=>p-1)} className="rounded-full border border-primary/30 bg-white/80 px-4 py-2 disabled:opacity-40">‹</button>
 <span aria-live="polite" className="text-sm" data-testid="character-page">{safePage+1} / {pageCount}</span>
 <button type="button" aria-label={navigation[1]} disabled={safePage===pageCount-1} onClick={()=>setPage(p=>p+1)} className="rounded-full border border-primary/30 bg-white/80 px-4 py-2 disabled:opacity-40">›</button>
 </div>}
 <div className="max-w-full pb-2"><div data-testid="character-rows" data-rows={rowCount} className="flex flex-col gap-1 sm:gap-1.5 md:gap-2 mx-auto w-full min-w-0" aria-label={keyboardLabel}>{rows.map((row,i)=><div key={i} style={{gridTemplateColumns:`repeat(${row.length}, minmax(0, 1fr))`,width:`${row.length/Math.max(...rows.map(r=>r.length))*100}%`}} className="grid mx-auto gap-[3px] sm:gap-1.5 md:gap-2" data-testid="character-row">{row.map(c=><button type="button" key={c} aria-describedby={feedback.descriptionFor(c)} disabled={disabled||guessedLetters.has(c)} onClick={()=>onGuess(c)} className={`${sizes[letterSize-1]??sizes[0]} !w-full min-w-0 rounded-lg sm:rounded-xl md:rounded-2xl font-bold transition-all duration-300 ${guessedLetters.has(c)?correctLetters.has(c)?'bg-gradient-to-br from-success via-success/90 to-emerald-400 text-white shadow-lg border border-success/50':'bg-muted/30 text-muted-foreground/40 border border-muted/50 shadow-inner':'bg-white/90 hover:bg-primary hover:text-white shadow-lg border border-primary/20'} disabled:cursor-not-allowed`}>{c}</button>)}</div>)}</div></div>
 </>}
 </div>;
}

