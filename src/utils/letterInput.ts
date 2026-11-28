import type {ContentLanguage} from '@/content/validation';
import {ICELANDIC_ORDINARY_ACTIVATION} from '@/content/icelandicOrdinaryActivation';
export function normalizeLetter(value:string){return value.normalize('NFC').replace(/ß/g,'ẞ').toUpperCase();}
export function isScriptGuess(value:string,language:ContentLanguage | typeof ICELANDIC_ORDINARY_ACTIVATION.code){
 if(Array.from(value.normalize('NFC')).length!==1)return false;
 if(language===ICELANDIC_ORDINARY_ACTIVATION.code)return ICELANDIC_ORDINARY_ACTIVATION.alphabet.includes(normalizeLetter(value));
 if(language==='zh-Hans')return /^\p{Script=Han}$/u.test(value);
 if(language==='ko')return /^[가-힣]$/u.test(value);
 if(language==='ja')return /^[\p{Script=Hiragana}\p{Script=Katakana}ー]$/u.test(value);
 return /^\p{L}$/u.test(value);
}

/** Visible separators are never guesses; accents and ligatures remain letters. */
export const isWordSeparator=(value:string):boolean=>[" ","-","'","’","・"].includes(value);
export const isWordSolved=(word:string,guesses:Set<string>):boolean=>word.length>0&&Array.from(word.normalize('NFC')).every(c=>isWordSeparator(c)||guesses.has(c));
