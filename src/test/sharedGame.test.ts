import {describe,it,expect} from 'vitest';
import {publishedWords,publishedCatalog} from '@/content/runtime';
import {alphabetFor,guessLetters,exerciseInputLanguage} from '@/utils/gameLanguageRules';
import {isScriptGuess,normalizeLetter,isWordSeparator} from '@/utils/letterInput';
import {languageOptions} from '@/content/languages';
import {gameTitles,translations} from '@/content/gameLocale';
import {eligibleWords} from '@/utils/wordSelection';
import {exerciseHint} from '@/content/exercises';
import {examCategory} from '@/content/examCategories';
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
 it.each(['de','es','zh-Hans','ja','ko','fr'] as const)('checks distinct shared-bank clues in all support languages for %s',(wordLanguage)=>{
  const violations: {entryId:string;language:string;problem:string}[]=[];
  let checked=0;
  for(const entry of publishedCatalog.entries.filter(e=>e.language===wordLanguage&&!e.entryId.startsWith('extension.')&&e.exerciseType!=='nursery-lyric'&&!e.categoryIds.some(id=>examCategory(id))))for(const {code} of languageOptions){
   const hint=exerciseHint(publishedCatalog,entry,code);
   // Keep every lookup and the same language-specific thresholds. Collect
   // failures before asserting so successful lookups do not create
   // hundreds of thousands of assertion/reporting objects or stall worker RPC.
   const minimum=['zh-Hans','ja','ko'].includes(code)?1:4;
   if(!hint || !(hint.hint.length>minimum))violations.push({entryId:entry.entryId,language:code,problem:'missing-or-short-direct'});
   if(entry.exerciseType!=='grammar-completion'){
    if(hint?.vagueHint===hint?.hint)violations.push({entryId:entry.entryId,language:code,problem:'identical-pair'});
    if(!hint || !((hint.vagueHint?.length??0)>minimum))violations.push({entryId:entry.entryId,language:code,problem:'missing-or-short-vague'});
   }
   checked++;
  }
  expect(checked).toBeGreaterThan(0);
  expect(violations).toEqual([]);
 });
 it('language-specific nursery lyrics keep their existing native clues',()=>{
  for(const entry of publishedCatalog.entries.filter(e=>e.exerciseType==='nursery-lyric')){
   const hint=exerciseHint(publishedCatalog,entry,entry.language);
   expect(hint?.hint.trim().length).toBeGreaterThan(1);
   expect(hint?.vagueHint).not.toBe(hint?.hint);
   expect(hint?.vagueHint?.trim().length).toBeGreaterThan(1);
  }
 });
 it('national exam words retain native clue pairs without inventing foreign exam equivalents',()=>{
  for(const entry of publishedCatalog.entries.filter(e=>e.categoryIds.some(id=>examCategory(id)))){
   const exam=examCategory(entry.categoryIds[0])!;
   expect(entry.language).toBe(exam.language);
   expect(exerciseHint(publishedCatalog,entry,entry.language)).toEqual({hint:entry.hint,vagueHint:entry.vagueHint});
   for(const {code} of languageOptions)if(code!==entry.language)expect(exerciseHint(publishedCatalog,entry,code)).toBeNull();
  }
 });
 it('every UI translation has six nonempty language values',()=>{for(const [key,row]of Object.entries(translations))for(const l of ['de','es','zh-Hans','ja','ko','fr'] as const)expect(row[l]?.trim().length,key+' '+l).toBeGreaterThan(0);});
});
