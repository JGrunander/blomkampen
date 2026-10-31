import rawSongs from './songs.json';
import type {ContentLanguage} from '@/content/validation';

export type NurseryGap = {line:number;answer:string};
export type NurserySong = {
 id:string;language:ContentLanguage;title:string;lines:string[];
 gaps:NurseryGap[];rights:'traditional'|'historical'|'original';source:string|null;
};
export const nurserySongs=rawSongs as NurserySong[];
export const normalizeNursery=(value:string)=>value.normalize('NFC').toUpperCase();
export const nurseryLetters=(value:string)=>Array.from(normalizeNursery(value)).filter(c=>/\p{L}/u.test(c));
export function isNurseryGapSolved(gap:NurseryGap,guessed:ReadonlySet<string>){
 const letters=nurseryLetters(gap.answer);
 return letters.length>0&&letters.every(c=>guessed.has(c));
}
/** The omitted verses stay completely blank until their answer has been solved. */
export function visibleNurseryLines(song:NurserySong,completed:number):(string|null)[]{
 return song.lines.map((line,index)=>{
  const gapPosition=song.gaps.findIndex(g=>g.line===index);
  return gapPosition>=0&&gapPosition>=completed?null:line;
 });
}
/** Use all approved missing words in the chosen language, not letters from the answer alone. */
export function nurseryScriptLetters(language:ContentLanguage):string[]{
 return Array.from(new Set(nurserySongs.filter(s=>s.language===language)
  .flatMap(s=>s.gaps.flatMap(g=>nurseryLetters(g.answer)))));
}
