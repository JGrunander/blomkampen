import {useRef,useState} from 'react';
import type {ContentLanguage} from '@/content/validation';
import {publishedWords} from '@/content/runtime';
import {gameText} from '@/content/gameLocale';
import {Button} from './ui/button';
import {alphabetFor} from '@/utils/gameLanguageRules';
import {isScriptGuess} from '@/utils/letterInput';
// Fixed per-language palette, independent of the selected answer and its order.
const palettes=Object.fromEntries(['zh-Hans','ko'].map(l=>[l,Array.from(new Set(publishedWords(l as ContentLanguage).flatMap(w=>Array.from(w.word)).filter(c=>/\p{L}/u.test(c)))).sort()]));
export default function CharacterInput({language,onGuess,disabled,guessedLetters,correctLetters,letterSize,rowCount}:{language:ContentLanguage;onGuess:(c:string)=>void;disabled:boolean;guessedLetters:Set<string>;correctLetters:Set<string>;letterSize:number;rowCount:number}){
 const [value,setValue]=useState('');const composing=useRef(false);
 const [layout,setLayout]=useState<'alphabetical'|'keyboard'>('alphabetical');
 const inputRef=useRef<HTMLInputElement>(null);
 const letters=language==='ja'?Array.from(alphabetFor('ja')):(palettes[language]??[]);
 const rows=Array.from({length:rowCount},(_,i)=>{
 const start=i*Math.floor(letters.length/rowCount)+Math.min(i,letters.length%rowCount);
 const count=Math.floor(letters.length/rowCount)+(i<letters.length%rowCount?1:0);
 return letters.slice(start,start+count);
 });
 const alphaLabel=language==='ko'?'가나다':language==='ja'?'あいうえお':'汉字';
 const keyboardLabel=gameText(language,'Tangentbord','Keyboard','Тастатура');
 const changeLayout=()=>{setLayout(v=>v==='alphabetical'?'keyboard':'alphabetical');if(layout==='alphabetical')inputRef.current?.focus();};
 const normalized=value.normalize('NFC').trim();
 const valid=isScriptGuess(normalized,language);
 const submit=()=>{if(!composing.current&&!disabled&&valid&&!guessedLetters.has(normalized)){onGuess(normalized);setValue('');}};
 const label=gameText(language,'Skriv ett tecken','Enter one character','Унеси један знак');
 return <div className="w-full max-w-2xl mx-auto px-3 space-y-3" data-testid="character-input"><div className="flex justify-center"><Button type="button" variant="outline" onClick={changeLayout} aria-label={alphaLabel+' ↔ '+keyboardLabel} aria-pressed={layout==='keyboard'} className="rounded-xl gap-2"><span className={layout==='alphabetical'?'font-bold text-emerald-700':'text-muted-foreground'}>{alphaLabel}</span><span>↔</span><span className={layout==='keyboard'?'font-bold text-emerald-700':'text-muted-foreground'}>{keyboardLabel}</span></Button></div><form className="flex flex-wrap justify-center items-center gap-2" onSubmit={e=>{e.preventDefault();submit();}}>
 <label className="sr-only" htmlFor="script-guess">{label}</label><input ref={inputRef} id="script-guess" lang={language} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} value={value} placeholder={label} disabled={disabled} className="min-w-0 max-w-full w-60 rounded-xl border-2 border-primary/30 bg-background p-3 text-xl" onChange={e=>setValue(e.target.value)} onCompositionStart={()=>{composing.current=true;}} onCompositionEnd={()=>{composing.current=false;}} onKeyDown={e=>{if(e.key==='Enter'&&(e.nativeEvent.isComposing||composing.current||e.keyCode===229))e.preventDefault();}}/>
 <Button type="submit" disabled={disabled||!valid||guessedLetters.has(normalized)} className="rounded-xl min-h-12">{gameText(language,'Gissa','Guess','Погоди')}</Button></form><p className="text-sm text-center">{gameText(language,'Skriv klart ett tecken innan du gissar.','Finish composing, then guess one character.','Заврши унос једног знака, па погоди.')}</p>{layout==='keyboard'&&<p className="text-sm text-center text-muted-foreground">{language==='ko'?'기기의 한국어 키보드로 글자를 조합한 다음 맞혀 보세요.':language==='ja'?'端末の日本語キーボードで一文字を入力してから答えてください。':'请使用设备的中文键盘输入一个汉字，然后猜一猜。'}</p>}
 <div className="overflow-x-auto max-w-full pb-2"><div data-testid="character-rows" data-rows={rowCount} hidden={layout!=='alphabetical'} className={layout==='alphabetical'?"flex flex-col gap-2 mx-auto w-max min-w-full":"hidden"} aria-label={gameText(language,'Tangentbord','Keyboard','Тастатура')}>{rows.map((row,i)=><div key={i} className="flex justify-center gap-2" data-testid="character-row">{row.map(c=><button key={c} disabled={disabled||guessedLetters.has(c)} onClick={()=>onGuess(c)} className={'rounded-xl border-2 min-w-12 min-h-12 p-2 font-bold '+(guessedLetters.has(c)?correctLetters.has(c)?'bg-success text-white':'bg-muted opacity-50':'bg-white border-primary/20')} style={{width:40+letterSize*4,fontSize:Math.min(1.25+letterSize*.15,2)+'rem'}}>{c}</button>)}</div>)}</div></div>
 </div>;
}
