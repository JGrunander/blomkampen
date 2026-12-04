import rawSongs from './songs.json';
import rawClues from './clues.json';
import type {ContentLanguage} from '../validation';

export type SongToken = {text:string;concept?:string;name?:boolean};
export type BirthdaySong = {id:string;language:ContentLanguage;title:string;variant:string;lines:SongToken[][];source:string;rights:string;audio:null|{url:string;license:string;credit:string}};
export const birthdaySongs = rawSongs as BirthdaySong[];
export const birthdayClues = rawClues as Record<string,{direct:Partial<Record<ContentLanguage,string>>;picture:string}>;
export const normalise = (s:string) => s.normalize('NFC').toUpperCase();
export const lettersOf = (s:string) => Array.from(normalise(s)).filter(c=>/\p{L}/u.test(c));
export const puzzleTokens = (song:BirthdaySong) => song.lines.flat().filter(t=>!t.name);
export function isSolved(token:SongToken, guessed:ReadonlySet<string>) {
  const letters=lettersOf(token.text);
  return letters.length>0 && letters.every(c=>guessed.has(c));
}
/** Keep all occurrences. A repeated word is a new round, never a set/deduplication. */
export function collectedLines(song:BirthdaySong, completed:number, name='Alex'):string[] {
  let seen=0;
  const lines:string[]=[];
  for(const line of song.lines){
    const visible:string[]=[];
    for(const token of line){
      if(token.name){if(seen<=completed)visible.push(name);continue;}
      if(seen>=completed) { if(visible.length)lines.push(visible.join(song.language==='zh-Hans'?'':' '));return lines; }
      visible.push(token.text);seen++;
    }
    if(visible.length)lines.push(visible.join(song.language==='zh-Hans'?'':' '));
  }
  return lines;
}
/** Answer-independent palette: all approved songs in that language. */
export const birthdayScriptLetters = (language:ContentLanguage) => Array.from(new Set(
  birthdaySongs.filter(s=>s.language===language).flatMap(s=>puzzleTokens(s).flatMap(t=>lettersOf(t.text)))
));
