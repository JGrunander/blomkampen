import source from './finnishListeningPath.json';
import {appendReviewedFinnishCounts} from './finnishReviewedCounts';
import {additionalFinnishSentences, additionalFinnishSyllables} from './finnishListeningExpansion20261112';
import {finnishFollowupSentences,finnishFollowupSyllables} from './finnishListeningFollowup20261112';
import {finnishNextSentences,finnishNextSyllables} from './finnishListeningNext20261112';
import {finnishMoreSentences,finnishMoreSyllables} from './finnishListeningMore20261112';
import {finnishExtraSentences,finnishExtraSyllables} from './finnishListeningExtra20261112';
import {finnishReviewSentences,finnishReviewSyllables} from './finnishListeningReview20261112';
import {finnishAuditSentences,finnishAuditSyllables} from './finnishListeningAudit20261112';
import rawPictures from './soundPlay/fi.json';
import type {SoundPlayRound} from './swedishSoundPlayWords';
export const finnishMemoryWords=Object.keys(rawPictures);
export const finnishPictureOverrides:Readonly<Record<string,string>>={naula:"/sound-play/nail.svg",matto:"/sound-play/matto.svg",uuni:"/sound-play/uuni.svg"};
export const finnishPictures:Record<string,string>={...rawPictures,...source.extraPictures,...finnishPictureOverrides};
export const finnishModes=[
 {value:'course',label:'Vaiheittain'},{value:'all',label:'Sekoitettu harjoittelu'},
 {value:'listen',label:'Tunnista ääni'},{value:'rhyme',label:'Riimit'},
 {value:'sentence',label:'Laske sanat'},{value:'syllables',label:'Taputa tavut'},{value:'quantity',label:'Äänteen pituus'},
 {value:'compounds',label:'Yhdistä tavuja ja sanoja'},{value:'removePart',label:'Poista sanan osa'},
 {value:'onset',label:'Alkuäänne'},{value:'oddOnset',label:'Mikä alkaa eri äänteellä?'},
 {value:'memory',label:'Erillinen peli · Kuuntelumuisti'},
 {value:'first',label:'Kuuntele – ensimmäinen'},{value:'middle',label:'Kuuntele – keskimmäinen'},{value:'last',label:'Kuuntele – viimeinen'},
] as const;
export function finnishTapRounds():SoundPlayRound[]{
 const original:SoundPlayRound[]=source.syllables.map(row=>[row.word,String(row.count),[],{taps:row.count,unit:'syllables',stage:'syllables'}]);
 const existing=new Set(source.syllables.map(row=>row.word));
 const extra:SoundPlayRound[]=[...additionalFinnishSyllables,...finnishFollowupSyllables,...finnishNextSyllables,...finnishMoreSyllables,...finnishExtraSyllables,...finnishReviewSyllables,...finnishAuditSyllables].filter(([word])=>!existing.has(word)).map(([word,count])=>[word,String(count),[],{taps:count,unit:'syllables',stage:'syllables'}]);
 return appendReviewedFinnishCounts([...original,...extra], 'syllables');
}
export function finnishSentenceRounds():SoundPlayRound[]{
 const existing:SoundPlayRound[] = [...additionalFinnishSentences,...finnishFollowupSentences,...finnishNextSentences,...finnishMoreSentences,...finnishExtraSentences,...finnishReviewSentences,...finnishAuditSentences].map(([sentence,count])=>[sentence+'.',String(count),[],{taps:count,unit:'words',stage:'sentence'}]);
 return appendReviewedFinnishCounts(existing, 'sentence');
}
export function finnishQuantityRounds():SoundPlayRound[]{return source.quantity.map(row=>[row.context,row.answer,[...row.options],{stage:'quantity'}]);}
