import {describe,it,expect} from 'vitest';
import {publishedWords,publishedCatalog} from '@/content/runtime';
import {alphabetFor,guessLetters,exerciseInputLanguage} from '@/utils/gameLanguageRules';
import {isScriptGuess,normalizeLetter,isWordSeparator} from '@/utils/letterInput';
import {languageOptions} from '@/content/languages';
import {gameTitles,translations} from '@/content/gameLocale';
import {eligibleWords} from '@/utils/wordSelection';
import {exerciseHint} from '@/content/exercises';
describe('shared game in every language',()=>{
 it('has playable easy and hard words and translated titles for all languages',()=>{
  for(const {code} of languageOptions){expect(gameTitles[code].length).toBeGreaterThan(1);for(const difficulty of ['easy','hard'] as const)expect(eligibleWords(publishedWords(code),difficulty).length).toBeGreaterThan(0);}
 });
 it('every published new-language answer is solvable using its input adapter',()=>{
  for(const lang of ['de','es','zh-Hans','ja','ko','fr'] as const)for(const word of publishedWords(lang))for(const char of word.word){if(isWordSeparator(char))continue;const input=exerciseInputLanguage(word,lang);expect(input==='zh-Hans'||input==='ko'?isScriptGuess(char,input):alphabetFor(input).includes(char),lang+' '+word.word+' '+char).toBe(true);}
 });
 it('distinguishes accents, Spanish ñ and German sharp S without splitting it',()=>{
  expect(normalizeLetter('ß')).toBe('ẞ');expect(guessLetters('Ñ','es')).toEqual(['Ñ']);expect(guessLetters('Á','es')).toEqual(['Á']);expect(guessLetters('Ü','de')).toEqual(['Ü']);
 });
 it('accepts only complete CJK input units and rejects unfinished jamo and multiple units',()=>{
  expect(isScriptGuess('猫','zh-Hans')).toBe(true);expect(isScriptGuess('mao','zh-Hans')).toBe(false);expect(isScriptGuess('고','ko')).toBe(true);expect(isScriptGuess('ㄱ','ko')).toBe(false);expect(isScriptGuess('고양','ko')).toBe(false);expect(isScriptGuess('ぞ','ja')).toBe(true);
 });
 it('shared-bank words and grammar have distinct clues and all nine support languages',()=>{
  for(const entry of publishedCatalog.entries.filter(e=>['de','es','zh-Hans','ja','ko','fr'].includes(e.language)&&!e.entryId.startsWith('extension.')))for(const {code} of languageOptions){const hint=exerciseHint(publishedCatalog,entry,code);expect(hint?.hint.length).toBeGreaterThan(4);if(entry.exerciseType!=='grammar-completion'){expect(hint?.vagueHint).not.toBe(hint?.hint);expect(hint?.vagueHint?.length).toBeGreaterThan(4);}}
 });
 it('every UI translation has six nonempty language values',()=>{for(const [key,row]of Object.entries(translations))for(const l of ['de','es','zh-Hans','ja','ko','fr'] as const)expect(row[l]?.trim().length,key+' '+l).toBeGreaterThan(0);});
});

