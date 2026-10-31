import rawSongs from './songs.json';
import type {ContentLanguage} from '@/content/validation';

export type NurseryDifficulty='all'|'easy'|'hard';
export type NurseryHintLevel='easy'|'vague';
export type NurseryGap={line:number;answer:string;difficulty:'easy'|'hard';hint:string;vagueHint:string};
export type NurserySong={
 id:string;language:ContentLanguage;title:string;lines:string[];
 gaps:NurseryGap[];rights:'traditional'|'historical'|'original';source:string|null;
};
export type NurseryPart={text:string;gapIndex?:number;active?:boolean;hidden?:boolean};
export const nurserySongs=rawSongs as NurserySong[];
export const normalizeNursery=(value:string)=>value.normalize('NFC').toUpperCase();
export const nurseryLetters=(value:string)=>Array.from(normalizeNursery(value)).filter(c=>/\p{L}/u.test(c));
export const selectNurseryGaps=(song:NurserySong,difficulty:NurseryDifficulty):NurseryGap[]=>
 song.gaps.filter(g=>difficulty==='all'||g.difficulty===difficulty);
export function isNurseryGapSolved(gap:NurseryGap,guessed:ReadonlySet<string>){
 const letters=nurseryLetters(gap.answer);
 return letters.length>0&&letters.every(c=>guessed.has(c));
}
const isLetter=(char:string|undefined)=>!!char&&/\p{L}/u.test(char);
const compactScript=(language:ContentLanguage)=>['zh-Hans','ja','ko'].includes(language);

/**
 * Render the WHOLE lyric from the start. Blank only the target word, not the line.
 * If the same answer appears more than once, mask every occurrence so another
 * copy of the word cannot give away a later or current answer.
 */
export function visibleNurseryLines(song:NurserySong,completed:number,gaps:NurseryGap[]=song.gaps,
 guessed:ReadonlySet<string>=new Set()):NurseryPart[][]{
 return song.lines.map(line=>{
  const source=Array.from(line.normalize('NFC'));
  const upper=source.map(c=>normalizeNursery(c));
  const parts:NurseryPart[]=[];
  let cursor=0,chunk='';
  const flush=()=>{if(chunk){parts.push({text:chunk});chunk='';}};
  while(cursor<source.length){
   let match:{gap:NurseryGap;index:number;length:number}|undefined;
   for(let i=0;i<gaps.length;i++){
    const target=Array.from(normalizeNursery(gaps[i].answer));
    if(!target.length||cursor+target.length>source.length)continue;
    if(!target.every((letter,j)=>letter===upper[cursor+j]))continue;
    if(!compactScript(song.language)&&(isLetter(source[cursor-1])||isLetter(source[cursor+target.length])))continue;
    if(!match||target.length>match.length)match={gap:gaps[i],index:i,length:target.length};
   }
   if(!match){chunk+=source[cursor++];continue;}
   flush();
   const piece=source.slice(cursor,cursor+match.length);
   const resolved=match.index<completed;
   const active=match.index===completed;
   const text=resolved?piece.join(''):piece.map(c=>isLetter(c)?
    active&&guessed.has(normalizeNursery(c))?c:'＿':c).join('');
   parts.push({text,gapIndex:match.index,active:!resolved&&active,hidden:!resolved});
   cursor+=match.length;
  }
  flush();
  return parts;
 });
}
/** Answer-independent palette: all approved nursery words of the chosen language. */
export function nurseryScriptLetters(language:ContentLanguage):string[]{
 return Array.from(new Set(nurserySongs.filter(s=>s.language===language)
  .flatMap(s=>s.gaps.flatMap(g=>nurseryLetters(g.answer)))));
}
