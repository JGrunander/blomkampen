import {useRef,useState} from 'react';
import type {ContentLanguage} from '@/content/validation';
import {publishedWords} from '@/content/runtime';
import {gameText} from '@/content/gameLocale';
import {Button} from './ui/button';
import {isScriptGuess} from '@/utils/letterInput';
// Fixed per-language palette, independent of the selected answer and its order.
const palettes=Object.fromEntries(['zh-Hans','ko'].map(l=>[l,Array.from(new Set(publishedWords(l as ContentLanguage).flatMap(w=>Array.from(w.word)).filter(c=>/\p{L}/u.test(c)))).sort()]));
export default function CharacterInput({language,onGuess,disabled,guessedLetters,correctLetters,letterSize}:{language:ContentLanguage;onGuess:(c:string)=>void;disabled:boolean;guessedLetters:Set<string>;correctLetters:Set<string>;letterSize:number}){
 const [value,setValue]=useState('');const composing=useRef(false);
 const normalized=value.normalize('NFC').trim();
 const valid=isScriptGuess(normalized,language);
 const submit=()=>{if(!composing.current&&!disabled&&valid&&!guessedLetters.has(normalized)){onGuess(normalized);setValue('');}};
 const label=gameText(language,'Skriv ett tecken','Enter one character','Унеси један знак');
 return <div className="w-full max-w-2xl mx-auto px-3 space-y-3" data-testid="character-input"><form className="flex flex-wrap justify-center items-center gap-2" onSubmit={e=>{e.preventDefault();submit();}}>
 <label className="sr-only" htmlFor="script-guess">{label}</label><input id="script-guess" lang={language} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} value={value} placeholder={label} disabled={disabled} className="min-w-0 max-w-full w-60 rounded-xl border-2 border-primary/30 bg-background p-3 text-xl" onChange={e=>setValue(e.target.value)} onCompositionStart={()=>{composing.current=true;}} onCompositionEnd={()=>{composing.current=false;}} onKeyDown={e=>{if(e.key==='Enter'&&(e.nativeEvent.isComposing||composing.current||e.keyCode===229))e.preventDefault();}}/>
 <Button type="submit" disabled={disabled||!valid||guessedLetters.has(normalized)} className="rounded-xl min-h-12">{gameText(language,'Gissa','Guess','Погоди')}</Button></form><p className="text-sm text-center">{gameText(language,'Skriv klart ett tecken innan du gissar.','Finish composing, then guess one character.','Заврши унос једног знака, па погоди.')}</p>
 <div className="flex flex-wrap justify-center gap-2" aria-label={gameText(language,'Tangentbord','Keyboard','Тастатура')}>{(palettes[language]??[]).map(c=><button key={c} disabled={disabled||guessedLetters.has(c)} onClick={()=>onGuess(c)} className={'rounded-xl border-2 min-w-12 min-h-12 p-2 font-bold '+(guessedLetters.has(c)?correctLetters.has(c)?'bg-success text-white':'bg-muted opacity-50':'bg-white border-primary/20')} style={{fontSize:Math.min(1.25+letterSize*.15,2)+'rem'}}>{c}</button>)}</div>
 </div>;
}
