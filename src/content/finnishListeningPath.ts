import source from './finnishListeningPath.json';
import rawPictures from './soundPlay/fi.json';
import type {SoundPlayRound} from './swedishSoundPlayWords';
export const finnishMemoryWords=Object.keys(rawPictures);
export const finnishPictureOverrides:Readonly<Record<string,string>>={naula:"/sound-play/nail.svg"};
export const finnishPictures:Record<string,string>={...rawPictures,...source.extraPictures,...finnishPictureOverrides};
export const finnishModes=[
 {value:'course',label:'Vaiheittain'},{value:'all',label:'Sekoitettu harjoittelu'},
 {value:'listen',label:'Tunnista ääni'},{value:'rhyme',label:'Riimit'},
 {value:'syllables',label:'Taputa tavut'},{value:'quantity',label:'Äänteen pituus'},
 {value:'compounds',label:'Yhdistä tavuja ja sanoja'},{value:'onset',label:'Alkuäänne'},
 {value:'memory',label:'Erillinen peli · Kuuntelumuisti'},
 {value:'first',label:'Kuuntele – ensimmäinen'},{value:'middle',label:'Kuuntele – keskimmäinen'},{value:'last',label:'Kuuntele – viimeinen'},
] as const;
export function finnishTapRounds():SoundPlayRound[]{return source.syllables.map(row=>[row.word,String(row.count),[],{taps:row.count,unit:'syllables',stage:'syllables'}]);}
export function finnishQuantityRounds():SoundPlayRound[]{return source.quantity.map(row=>[row.context,row.answer,[...row.options],{stage:'quantity'}]);}
