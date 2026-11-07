import {it,expect} from 'vitest';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import type {ContentLanguage} from '@/content/validation';
import verbs from '../../content/source/norwegian-bokmal-40.json';
import adjectives from '../../content/source/norwegian-bokmal-41.json';
import seasoning from '../../content/source/norwegian-bokmal-42.json';
it('provides reviewed Bokmål clues for all 102 verb and 131 adjective meanings without new answers',()=>{
 expect(Object.keys(verbs.clueSets)).toHaveLength(102);expect(Object.keys(adjectives.clueSets)).toHaveLength(131);
 expect(verbs.entries).toHaveLength(900);expect(adjectives.entries).toHaveLength(894);
 expect(publishedWords('nb')).toHaveLength(1157);
 for(const source of [verbs,adjectives])for(const row of source.entries){
  const e=publishedCatalog.entries.find(e=>e.entryId===row.entryId)!;
  expect(e.acceptedAnswers[0]).toBe(row.expectedAnswer);expect(e.exercisePrompt).toBe(row.expectedPrompt);
  const expected=e.entryId===seasoning.entryId?seasoning.clues.nb:(source.clueSets as Record<string,{hint:string;vagueHint:string}>)[row.supportClueKey];
  const append=(s:string)=>row.expectedPrompt==='___'?s+' ___':s+'\n'+row.expectedPrompt;
  expect(exerciseHint(publishedCatalog,e,'nb')).toEqual({hint:append(expected.hint),vagueHint:append(expected.vagueHint)});
 }
});
it('preserves the distinctions between dimensions, age, temperature and taste',()=>{
 const c=publishedCatalog.clueSets!;
 expect(c['adjective.light'].nb?.hint).toContain('vekt');
 expect(c['adjective.bright'].nb?.hint).toContain('lys');
 expect(c['adjective.short'].nb?.hint).toContain('utstrekning');
 expect(c['adjective.young'].nb?.hint).toContain('år');
 expect(c['adjective.hot'].nb?.hint).toContain('temperatur');
 expect(c['adjective.spicy'].nb?.hint).toContain('smak');
 expect(c['verb.remember'].nb?.hint).not.toBe(c['verb.memorise'].nb?.hint);
});
it('separates Korean blandness from unsalted and verifies eleven independent clue-language choices',()=>{
 const e=publishedCatalog.entries.find(e=>e.entryId===seasoning.entryId)!;
 expect(e.supportClueKey).toBe('adjective.bland.ko');expect(e.acceptedAnswers).toEqual(['싱겁다']);
 expect(e.exercisePrompt).toBe('___');
 for(const language of Object.keys(publishedCatalog.languageVariants) as ContentLanguage[]){
  const expected=seasoning.clues[language];
  expect(exerciseHint(publishedCatalog,e,language)).toEqual({hint:expected.hint+' ___',vagueHint:expected.vagueHint+' ___'});
 }
 expect(publishedCatalog.entries.filter(e=>e.supportClueKey==='adjective.unsalted')).toHaveLength(7);
});
