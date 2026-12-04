import {useEffect,useRef,useState} from 'react';
import hanziReadings from './hanziReadings.json';
import {useGuessFeedback} from '@/hooks/useGuessFeedback';

// JIS kana keys (including the number row), and Korean standard two-set keys.
export const kanaRows=['ぬふあうえおやゆよわほへー','たていすかんなにらせ゛゜','ちとしはきくまのりれけむ','つさそひこみもねるめろ'];
export const hangulRows=['ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ','ㅁㄴㅇㄹㅎㅗㅓㅏㅣ','ㅋㅌㅊㅍㅠㅜㅡ'];
const latinRows=['qwertyuiop','asdfghjkl','zxcvbnm'];
const initial='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const medial='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
const final=' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';
const compounds:Record<string,string>={'ㅗㅏ':'ㅘ','ㅗㅐ':'ㅙ','ㅗㅣ':'ㅚ','ㅜㅓ':'ㅝ','ㅜㅔ':'ㅞ','ㅜㅣ':'ㅟ','ㅡㅣ':'ㅢ','ㄱㅅ':'ㄳ','ㄴㅈ':'ㄵ','ㄴㅎ':'ㄶ','ㄹㄱ':'ㄺ','ㄹㅁ':'ㄻ','ㄹㅂ':'ㄼ','ㄹㅅ':'ㄽ','ㄹㅌ':'ㄾ','ㄹㅍ':'ㄿ','ㄹㅎ':'ㅀ','ㅂㅅ':'ㅄ'};

/** Compose exactly one modern Hangul syllable; intermediate keys never guess. */
export function composeHangul(keys:string):string|null {
 const parts=Array.from(keys);if(!parts.length)return '';
 const l=initial.indexOf(parts.shift()!);if(l<0)return null;
 if(!parts.length)return initial[l];
 let vowel=parts.shift()!;if(!medial.includes(vowel))return null;
 if(parts.length&&medial.includes(parts[0])){vowel=compounds[vowel+parts.shift()]??'';if(!vowel)return null;}
 let tail=' ';if(parts.length){tail=parts.shift()!;if(parts.length)tail=compounds[tail+parts.shift()]??'';}
 const v=medial.indexOf(vowel),t=tail?final.indexOf(tail):-1;
 return parts.length||v<0||t<0?null:String.fromCharCode(0xac00+(l*21+v)*28+t);
}

export const koreanVariants:Record<string,string>={ㅂ:'ㅃ',ㅈ:'ㅉ',ㄷ:'ㄸ',ㄱ:'ㄲ',ㅅ:'ㅆ',ㅐ:'ㅒ',ㅔ:'ㅖ'};
const small:Record<string,string>={あ:'ぁ',い:'ぃ',う:'ぅ',え:'ぇ',お:'ぉ',や:'ゃ',ゆ:'ゅ',よ:'ょ',つ:'っ',わ:'ゎを'};
const katakana=(c:string)=>/^[ぁ-ゖ]$/u.test(c)?String.fromCharCode(c.charCodeAt(0)+0x60):c;
export const kanaShift:Record<string,string>={あ:'ぁ',い:'ぃ',う:'ぅ',え:'ぇ',お:'ぉ',や:'ゃ',ゆ:'ゅ',よ:'ょ',つ:'っ',わ:'を'};
export function applyKanaMark(c:string,mark:string):string {
 const base=c.normalize('NFD').replace(/[\u3099\u309a]/g,'');
 const combined=(base+(mark==='゛'?'\u3099':'\u309a')).normalize('NFC');
 return /^[ぁ-ゖァ-ヺ]$/u.test(combined)?combined:c;
}
export function kanaVariants(base:string,kat:boolean):string[]{
 const variants=[...(small[base]??'')];
 for(const mark of ['\u3099','\u309a']){const c=(base+mark).normalize('NFC');if(Array.from(c).length===1)variants.push(c);}
 return variants.map(c=>kat?katakana(c):c);
}
export const normalizePinyin=(s:string)=>s.toLowerCase().normalize('NFD').replace(/u:|u\u0308/g,'v').replace(/[\u0300-\u036f1-5]/g,'');
export function pinyinCandidates(query:string,letters:string[]):string[]{
 const q=normalizePinyin(query);if(!q)return [];
 const readings=hanziReadings as Record<string,string[]>;
 return letters.filter(c=>readings[c]?.some(r=>normalizePinyin(r).startsWith(q)));
}
type Props={language:string;letters:string[];onGuess:(c:string)=>void;disabled:boolean;guessedLetters:Set<string>;correctLetters:Set<string>;letterSize:number};

export default function ScriptKeyboard({language,letters,onGuess,disabled,guessedLetters,correctLetters,letterSize}:Props){
 const feedback=useGuessFeedback(language,guessedLetters,correctLetters);
 const [draft,setDraft]=useState(''),[kat,setKat]=useState(false),[open,setOpen]=useState<string|null>(null);
 const [candidatePage,setCandidatePage]=useState(0);
 const [shift,setShift]=useState(false);
 const [selected,setSelected]=useState(''),[nativeDraft,setNativeDraft]=useState(''),[native,setNative]=useState(false),[composing,setComposing]=useState(false);
 const composingRef=useRef(false);
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null),held=useRef(false);
 const clearHold=()=>{if(timer.current!==null){clearTimeout(timer.current);timer.current=null;}};
 useEffect(()=>{clearHold();setOpen(null);setDraft('');setSelected('');setNativeDraft('');setComposing(false);composingRef.current=false;setShift(false);setCandidatePage(0);return clearHold;},[language,disabled,guessedLetters]);
 const ko=language==='ko',ja=language==='ja';
 const rows=ja?kanaRows:ko?hangulRows:latinRows;
 const label=(c:string)=>{const key=shift?(ja?kanaShift[c]:ko?koreanVariants[c]:undefined)??c:c;return ja&&kat?katakana(key):key;};
 const variants=(c:string)=>ja?kanaVariants(c,kat):ko?Array.from(koreanVariants[c]??''):c==='v'?['ü']:[];
 const guess=(c:string)=>{if(!disabled&&!guessedLetters.has(c)){onGuess(c);setDraft('');setSelected('');setNativeDraft('');setOpen(null);}};
 const press=(c:string)=>{
  if(disabled)return;
  setSelected('');
  setShift(false);
  if(ja){setDraft(previous=>c==='゛'||c==='゜'?applyKanaMark(previous,c):c);setOpen(null);return;}
  setDraft(previous=>ko?(composeHangul(previous+c)===null?previous:previous+c):previous.length<8?previous+c:previous);
  setCandidatePage(0);setOpen(null);
 };
 const composed=native?nativeDraft.normalize('NFC'):ko?composeHangul(draft):ja?draft:selected;
 const ready=!composing&&!!composed&&(ko?/^[가-힣]$/u.test(composed):ja?/^[ぁ-ゖァ-ヺー]$/u.test(composed):/^[\u3400-\u9fff]$/u.test(composed))&&!guessedLetters.has(composed);
 const candidates=ko||ja?[]:pinyinCandidates(draft,letters);
 const readings=Object.values(hanziReadings as Record<string,string[]>).flat().map(normalizePinyin);
 const q=normalizePinyin(draft);
 const severalSyllables=readings.some(r=>q.startsWith(r)&&q.length>r.length&&readings.includes(q.slice(r.length)));
 const pinyinHint=candidates.length
  ?(readings.includes(q)?'选择汉字，再按 ✓ 提交。':'拼音尚未输完；可以继续输入，也可以选择汉字。')
  :severalSyllables?'请一次输入一个字的拼音，例如先输入 qi，选字并提交后再输入 ge。':'本游戏字库没有匹配字。请检查拼音，或使用设备键盘；这不会扣分。';
 const pages=Math.ceil(candidates.length/12),safePage=Math.min(candidatePage,Math.max(0,pages-1));
 const copy=ja?{back:'削除',send:'回答',close:'閉じる',help:'文字を選び、必要なら ゛・゜ を付けて送信。長押し・▾ でも変体を選べます。',prev:'前の文字',next:'次の文字'}:ko?{back:'지우기',send:'정답 확인',close:'닫기',help:'자음과 모음으로 한 글자를 만든 뒤 보내세요. 길게 누르거나 ▾ 를 누르면 다른 글자가 나옵니다.',prev:'이전 글자',next:'다음 글자'}:{back:'删除',send:'提交',close:'关闭',help:'每次输入一个汉字的拼音，选择汉字后按 ✓ 提交。ü 用 V 输入。输入拼音时不会扣分。',prev:'上一组字',next:'下一组字'};
 const style=(c:string)=>guessedLetters.has(c)?correctLetters.has(c)?'bg-success text-white':'bg-muted/30 text-muted-foreground/40':'bg-white/90 text-foreground border-primary/20';
 return <div className="relative space-y-1 w-full min-w-0 max-w-[340px] sm:max-w-md md:max-w-lg lg:max-w-2xl mx-auto" data-testid="script-keyboard">
  {feedback.descriptions}
  <div className="flex items-center justify-between gap-2 text-xs">
   <span>{ja?'かなを選ぶ → ✓ 回答':ko?'자음 + 모음 → 한 글자 → ✓':'一个字的拼音 → 选汉字 → ✓'}</span>
   <button type="button" disabled={disabled} aria-pressed={native} onClick={()=>{setNative(v=>!v);setDraft('');setSelected('');setNativeDraft('');setComposing(false);composingRef.current=false;}} className="shrink-0 rounded-lg border px-2 py-1">{native?(ja?'画面のキー':ko?'화면 키':'屏幕键盘'):(ja?'端末のキーボード':ko?'기기 키보드':'设备键盘')}</button>
  </div>
  <div className="flex items-center gap-1 w-full">
   <output aria-live="polite" className="flex-1 min-w-0 h-9 px-2 rounded-lg border border-primary/20 bg-white/80 text-center text-xl leading-9 truncate" data-testid="script-draft">{composed||(!native&&!ko&&!ja?draft:'')||'\u00a0'}</output>
   {ja&&<button type="button" disabled={disabled} aria-label={kat?'カタカナ → ひらがな':'ひらがな → カタカナ'} aria-pressed={kat} onClick={()=>{clearHold();setKat(v=>!v);setDraft('');setShift(false);setOpen(null);}} className="h-9 px-2 rounded-lg border border-primary/20 bg-white text-sm font-bold">あ/ア</button>}
   {(ko||ja)&&<button type="button" aria-label="Shift" aria-pressed={shift} disabled={disabled} onClick={()=>{clearHold();setOpen(null);setShift(v=>!v);}} className={`h-9 w-9 shrink-0 rounded-lg border text-xl ${shift?'bg-primary text-white':'bg-white border-primary/20'}`}>⇧</button>}
   <button type="button" disabled={disabled||!(native?nativeDraft:draft)} aria-label={copy.back} onClick={()=>{if(native)setNativeDraft(s=>Array.from(s).slice(0,-1).join(''));else setDraft(s=>ja?s.normalize('NFD').slice(0,-1).normalize('NFC'):s.slice(0,-1));setSelected('');setCandidatePage(0);}} className="h-9 w-9 shrink-0 rounded-lg border border-primary/20 bg-white text-xl disabled:opacity-40">⌫</button>
   {<button type="button" aria-label={copy.send} title={copy.send} disabled={disabled||!ready} onClick={()=>{if(ready&&!composingRef.current)guess(composed!);}} className="h-9 px-2 shrink-0 rounded-lg bg-[#00a651] text-white text-xl disabled:opacity-40">✓ <span className="text-xs">{copy.send}</span></button>}
   <details className="shrink-0">
    <summary aria-label={ja?'使い方':ko?'도움말':'帮助'} className="flex h-9 w-8 cursor-pointer list-none items-center justify-center rounded-lg text-foreground/60 text-sm font-bold [&::-webkit-details-marker]:hidden">?</summary>
    <p className="absolute z-20 top-10 inset-x-0 rounded-xl border border-primary/20 bg-white p-3 text-sm shadow-lg">{copy.help}</p>
   </details>
  </div>
  {native&&<input type="text" lang={language} aria-label={ja?'一文字を入力':ko?'한 글자 입력':'输入一个汉字'} placeholder={ja?'かな一文字':ko?'한 글자':'一个汉字'} value={nativeDraft} disabled={disabled} autoComplete="off" autoCorrect="off" spellCheck={false}
   onChange={e=>setNativeDraft(e.target.value)}
   onCompositionStart={()=>{composingRef.current=true;setComposing(true);}}
   onCompositionEnd={e=>{setNativeDraft(e.currentTarget.value);composingRef.current=false;setComposing(false);}}
   onKeyDown={e=>{e.stopPropagation();}}
   className="w-full h-11 rounded-lg border border-primary/30 bg-white px-3 text-xl text-center"/>}
  {!native&&<div className="flex flex-col items-center gap-1 sm:gap-1.5 w-full" data-testid="script-key-rows">{rows.map((row,i)=><div key={i} className="flex gap-1 w-full" style={{maxWidth:`${Array.from(row).length/Math.max(...rows.map(r=>r.length))*100}%`}}>{Array.from(row).map(c=><div className="relative min-w-0 flex-1" key={c}>
   <button type="button" aria-label={label(c)} aria-describedby={ja?feedback.descriptionFor(label(c)):undefined} aria-expanded={variants(c).length?open===c:undefined} disabled={disabled}
    onPointerDown={e=>{if(e.button!==0)return;clearHold();held.current=false;if(variants(c).length){e.currentTarget.setPointerCapture(e.pointerId);timer.current=setTimeout(()=>{held.current=true;setOpen(c);},450);}}}
    onPointerUp={clearHold} onPointerLeave={clearHold} onPointerCancel={()=>{clearHold();held.current=true;}}
    onContextMenu={e=>{if(variants(c).length)e.preventDefault();}}
    onKeyDown={e=>{if(e.key==='ArrowDown'&&variants(c).length){e.preventDefault();setOpen(c);}if(e.key==='Escape')setOpen(null);}}
    onClick={()=>{clearHold();if(held.current){held.current=false;return;}press(label(c));}}
    className={`w-full min-w-0 min-h-11 rounded-lg border shadow-sm select-none touch-manipulation font-bold ${ja?style(label(c)):'bg-white/90 border-primary/20'}`} style={{fontSize:`clamp(14px, ${2+letterSize*.2}vw, ${18+letterSize*3}px)`,minHeight:34+letterSize*4}}>{label(c)}</button>
   {!!variants(c).length&&<button type="button" disabled={disabled} aria-label={label(c)+' · '+variants(c).join(' ')} aria-expanded={open===c} onClick={()=>{clearHold();held.current=false;setOpen(open===c?null:c);}} className="absolute bottom-0 right-0 w-5 h-5 text-[10px] leading-none rounded-br-lg text-foreground/45 hover:bg-primary/10">▾</button>}
  </div>)}</div>)}</div>}
  {!native&&open&&<div role="group" aria-label={label(open)} className="flex flex-wrap justify-center gap-2 p-2 rounded-xl bg-white border border-primary/30">{variants(open).map(c=><button type="button" key={c} aria-describedby={ja?feedback.descriptionFor(c):undefined} disabled={disabled||(ja&&guessedLetters.has(c))} onClick={()=>press(c)} className={`rounded-xl min-w-11 min-h-11 px-2 text-xl font-bold ${ja?style(c):'bg-white'}`}>{c}</button>)}<button type="button" aria-label={copy.close} onClick={()=>setOpen(null)} className="px-3">×</button></div>}
  {!native&&!ko&&!ja&&draft&&<div className="space-y-1" data-testid="pinyin-candidates">
   <div className="flex gap-1 overflow-x-auto overscroll-x-contain pb-1" aria-live="polite">{candidates.slice(safePage*12,safePage*12+12).map(c=><button type="button" key={c} aria-describedby={feedback.descriptionFor(c)} disabled={disabled||guessedLetters.has(c)} aria-pressed={selected===c} onClick={()=>setSelected(c)} className={`shrink-0 min-w-10 min-h-10 rounded-lg border text-xl ${selected===c?'ring-2 ring-primary':''} ${style(c)}`}>{c}</button>)}</div>
   {<p className="text-xs text-center" role="status">{pinyinHint}</p>}
   {pages>1&&<div className="flex justify-center items-center gap-3"><button type="button" aria-label={copy.prev} disabled={disabled||safePage===0} onClick={()=>setCandidatePage(p=>p-1)} className="p-2">‹</button><span>{safePage+1} / {pages}</span><button type="button" aria-label={copy.next} disabled={disabled||safePage===pages-1} onClick={()=>setCandidatePage(p=>p+1)} className="p-2">›</button></div>}
  </div>}
 </div>;
}
