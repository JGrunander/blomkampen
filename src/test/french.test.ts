import {describe,it,expect} from 'vitest';
import {catalog,checkAnswer,publishedWords} from '@/content/catalog';
import {equivalentEntry,exerciseHint} from '@/content/exercises';
import {languageOptions} from '@/content/languages';
import {alphabetFor,guessLetters} from '@/utils/gameLanguageRules';
import {isWordSeparator,isWordSolved} from '@/utils/letterInput';
import {wordMatchesFilter} from '@/utils/wordSelection';
import {translations} from '@/content/gameLocale';
import {reconcileDraft} from '@/content/draftReconciliation';
const french=catalog.entries.filter(e=>e.language==='fr'&&e.reviewStatus==='published');
const get=(id:string)=>french.find(e=>e.entryId===id)!;
describe('French in the existing game',()=>{
 it('covers the shared vocabulary and provides independent clues in every supported language',()=>{
  expect(languageOptions.find(l=>l.code==='fr')?.countryCode).toBe('FR');
  expect(french.filter(e=>e.exerciseType==='vocabulary').length).toBeGreaterThanOrEqual(673);
  expect(french.filter(e=>e.exerciseType==='grammar-completion')).toHaveLength(47);
  for(const e of french.filter(e=>!e.entryId.startsWith('extension.')))for(const {code} of languageOptions){
   expect(exerciseHint(catalog,e,code)?.hint).toBeTruthy();
   if(e.exerciseType==='vocabulary')expect(equivalentEntry(catalog,e,code)).not.toBeNull();
   else if(e.exerciseType==='grammar-completion'&&code!=='fr')expect(equivalentEntry(catalog,e,code)).toBeNull();
  }
 });
 it('preserves accents and ligatures and accepts both apostrophe shapes without dropping the apostrophe',()=>{
  expect(checkAnswer(get('core.elephant.fr'),'e\u0301le\u0301phant')).toBe(true);
  expect(checkAnswer(get('core.elephant.fr'),'elephant')).toBe(false);
  expect(checkAnswer(get('subject.body.heart.fr'),'cœur')).toBe(true);
  expect(checkAnswer(get('subject.body.heart.fr'),'coeur')).toBe(false);
  expect(checkAnswer(get('practice.fr.elision'),"l'")).toBe(true);
  expect(checkAnswer(get('practice.fr.elision'),'l’')).toBe(true);
  expect(checkAnswer(get('practice.fr.elision'),'l')).toBe(false);
  expect(checkAnswer(get('practice.fr.past-participle'),'mange')).toBe(false);
  expect(checkAnswer(get('practice.fr.past-participle'),'mangé')).toBe(true);
 });
 it('makes every answer playable and does not require guessing separators',()=>{
  for(const e of french)for(const c of e.acceptedAnswers[0])expect(isWordSeparator(c)||alphabetFor(e.inputAlphabetId).includes(c)).toBe(true);
  expect(guessLetters('E','fr')).toEqual(['E']);
  expect(isWordSolved('ÉTÉ',new Set(['E','T']))).toBe(false);
  expect(isWordSolved("L'ŒIL",new Set(['L','Œ','I']))).toBe(true);
 });
 it('classifies French expressions by French grammar',()=>{
  for(const id of ['shared.feeling.hungry.fr','shared.feeling.thirsty.fr']){
   const w=publishedWords('fr').find(w=>w.entryId===id)!;
   expect(wordMatchesFilter(w,{type:'wordclass',wordClass:'verb'})).toBe(true);
   expect(wordMatchesFilter(w,{type:'wordclass',wordClass:'adjektiv'})).toBe(false);
  }
  for(const row of Object.values(translations))expect(row.fr.trim()).not.toBe('');
 });
 it('retains new French category labels when an older local category is explicitly restored',()=>{
  const current=catalog.categories[0],labels={...current.labels};delete labels.fr;
  const local={...catalog,categories:[{...current,labels:{...labels,sv:'Lokalt namn'}}]};
  const result=reconcileDraft(local,catalog,new Set(['category:'+current.id]));
  expect(result.categories[0].labels.fr).toBe(current.labels.fr);
  expect(result.categories[0].labels.sv).toBe('Lokalt namn');
 });
});

