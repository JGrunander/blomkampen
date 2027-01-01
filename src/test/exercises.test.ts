import {describe,it,expect} from 'vitest';
import {catalog} from '@/content/catalog';
import {exerciseHint,equivalentEntry,sameExercise} from '@/content/exercises';
import {answerMatches} from '@/content/answers';
import {wordMatchesFilter} from '@/utils/wordSelection';
describe('language-specific exercises and support hints',()=>{
 const cat=catalog.entries.find(e=>e.entryId==='legacy.en.0000')!;
 it('keeps CAT as the answer with an explicit Swedish hint',()=>{
  // The reviewed clues now end with a full stop. The words must still be exactly these.
  expect(exerciseHint(catalog,cat,'sv')?.hint).toMatch(/^Ett husdjur som jamar\.?$/);
  expect(equivalentEntry(catalog,cat,'sv')?.acceptedAnswers).toEqual(['KATT']);
  expect(cat.acceptedAnswers).toEqual(['CAT']);
 });
 it('does not treat a draft as a translation',()=>{const horse=catalog.entries.find(e=>e.entryId==='legacy.en.0002')!;const draftBank={...catalog,entries:catalog.entries.map(e=>e.entryId==='core.horse.de'?{...e,reviewStatus:'draft' as const}:e)};expect(equivalentEntry(draftBank,horse,'de')).toBeNull();});
 it('does not connect present and past tense merely because the concept is the same',()=>{
  const past={...cat,exerciseType:'past',exerciseKey:'sleep.past'};
  const present={...cat,exerciseType:'present',exerciseKey:'sleep.present'};
  expect(sameExercise(past,present)).toBe(false);
  const slept=catalog.entries.find(e=>e.entryId==='legacy.en.0368')!;
  expect(exerciseHint(catalog,slept,'sv')?.hint).toContain('engelska — enkel dåtid');
  expect(equivalentEntry(catalog,slept,'sv')).toBeNull();
  expect(wordMatchesFilter({word:'SLEPT',hint:slept.hint,category:'Tenses',difficulty:'easy',partOfSpeech:'verb',exerciseType:'past'},{type:'wordclass',wordClass:'tempus'})).toBe(true);
 });
 it('has no index-based or homograph fallback',()=>{
  const unrelated={...cat,conceptId:'missing.concept',hintTranslations:undefined};
  expect(exerciseHint(catalog,unrelated,'sv')).toBeNull();
 });
 it('can assess German noun capitalization without losing accent distinctions',()=>{
  const entry={...cat,language:'de' as const,caseSensitive:true,acceptedAnswers:['Straße']};
  expect(answerMatches(entry,'Straße',catalog.languageVariants.de)).toBe(true);
  expect(answerMatches(entry,'straße',catalog.languageVariants.de)).toBe(false);
  expect(answerMatches(entry,'Strasse',catalog.languageVariants.de)).toBe(false);
 });
});
