import assert from 'node:assert/strict';
import {describe,it,expect} from 'vitest';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {buildCategoryMenu} from '@/content/categoryMenu';
import {wordMatchesFilter} from '@/utils/wordSelection';
import {exerciseHint} from '@/content/exercises';
import {wordClassExplanations} from '@/content/wordClassExplanations';
import {getWordClassDescription} from '@/utils/wordClassHelper';
import {partOfSpeechLabel} from '@/content/grammar';
import {applyGrammarReview,type GrammarReview} from '@/content/grammarReview';
import corrections from '@/content/reviews/grammar-foundation.json';
import type {ContentLanguage,ContentPackage} from '@/content/validation';
const languages=Object.keys(publishedCatalog.languageVariants) as ContentLanguage[];
const entry=(language:string,answer:string)=>publishedCatalog.entries.find(e=>e.entryId.startsWith('wordclass.')&&e.language===language&&e.acceptedAnswers[0]===answer)!;
describe('language-specific grammar foundation',()=>{
 it('makes numerals and pronouns reachable in all available language menus',()=>{
  for(const language of languages){
   const menu=buildCategoryMenu(language).classes;
   for(const key of ['numeral','pronoun'] as const){
    const filter={type:'wordclass' as const,wordClass:key};
    expect(menu.some(m=>m.id==='class:'+key),`${language} ${key} menu`).toBe(true);
    expect(publishedWords(language).filter(w=>wordMatchesFilter(w,filter)).length,`${language} ${key} words`).toBeGreaterThan(0);
    expect(getWordClassDescription(key,language)).toBe(wordClassExplanations[key][language]);
   }
  }
 },60000);
 it('distinguishes Swedish subordinators and Korean connecting adverbs',()=>{
  expect(buildCategoryMenu('sv').classes.some(m=>m.id==='class:subjunction')).toBe(true);
  expect(buildCategoryMenu('ko').classes.some(m=>m.id==='class:conjunction')).toBe(false);
  expect(publishedCatalog.entries.find(e=>e.entryId==='wordclass.foundation.ko.connector.addition')?.partOfSpeech).toBe('adverb');
 },60000);
 it('does not confuse adverbial function with lexical class',()=>{
  expect(entry('de','PLÖTZLICH').partOfSpeech).toBe('adjective');
  expect(entry('de','ZIEMLICH').partOfSpeech).toBe('adjective');
  for(const word of ['GLEICH','BESONDERS','OFFENBAR','WAHRSCHEINLICH'])expect(entry('de',word).partOfSpeech).toBe('adverb');
  expect(entry('ko','나중에').partOfSpeech).toBe('adverbial-expression');
  expect(entry('ja','きれい').partOfSpeech).toBe('na-adjective');
  expect(entry('fr','À PEINE').partOfSpeech).toBe('adverbial-expression');
  const words=publishedWords('ko');
  expect(wordMatchesFilter(words.find(w=>w.entryId===entry('ko','나중에').entryId)!,{type:'wordclass',wordClass:'adverb'})).toBe(false);
 });
 it('labels every reviewed unit and separates recall from sentence completion',()=>{
  const reviewed = publishedCatalog.entries.filter(entry => entry.entryId.startsWith('wordclass.'));
  expect(reviewed.length).toBeGreaterThanOrEqual(4103);
  for (const entry of reviewed) {
   const completesSentence = entry.exercisePrompt !== '___';
   assert.equal(entry.practiceKind, completesSentence ? 'sentence-completion' : 'word-recall', entry.entryId);
   const sentenceSuffix = '\n' + entry.exercisePrompt;
   for (const language of languages) {
    const context = `${entry.entryId} (${language})`;
    assert.ok(partOfSpeechLabel(entry.partOfSpeech, language), `${context}: missing word-class label`);
    const clue = exerciseHint(publishedCatalog, entry, language);
    assert.ok(clue?.hint, `${context}: missing direct hint`);
    assert.ok(clue.vagueHint, `${context}: missing vague hint`);
    assert.notEqual(clue.hint, clue.vagueHint, `${context}: identical hints`);
    if (completesSentence) {
     // Six sentences were made clearer together with their clues (28 December 2026). Every clue still ends with a sentence to complete.
     const ends = (text: string) => text.endsWith(sentenceSuffix) || language === entry.language && /\n[^\n]*___[^\n]*$/.test(text);
     assert.ok(ends(clue.hint), `${context}: direct hint is missing the sentence prompt`);
     assert.ok(ends(clue.vagueHint), `${context}: vague hint is missing the sentence prompt`);
    }
   }
  }
 });
 it('keeps companionship distinct from instrumental use on every clue language',()=>{
  for(const [l,w] of [['ja','と'],['ko','와'],['ko','과']]){
   const e=entry(l,w);for(const language of languages){
    const clue=exerciseHint(publishedCatalog,e,language)!;
    expect(clue.hint).not.toMatch(/redskap|instrument|Werkzeug|道具|도구/);
   }
  }
 });
 it('does not silently apply a review to a changed answer',()=>{
  const review=corrections as GrammarReview;
  const first=Object.keys(review.patches)[0];
  const source={...publishedCatalog,entries:[{...publishedCatalog.entries.find(e=>e.entryId===first)!,acceptedAnswers:['CHANGED']}]} as ContentPackage;
  expect(()=>applyGrammarReview(source,{...review,patches:{[first]:review.patches[first]},entries:[]})).toThrow(/answer changed/);
 });

});

