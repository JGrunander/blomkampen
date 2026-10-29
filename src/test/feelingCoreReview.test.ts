import {describe,it,expect} from 'vitest';
import {publishedCatalog} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {languageOptions} from '@/content/languages';
const bank=publishedCatalog;
const concepts=['happy','sad','angry','scared','tired','hungry','thirsty','brave'];
const entries=bank.entries.filter(e=>concepts.some(k=>e.conceptId==='shared.feeling.'+k));
const word=(key:string,language:string)=>entries.find(e=>e.conceptId==='shared.feeling.'+key&&e.language===language)!;
describe('reviewed core feelings and states',()=>{
 it('retains eight meanings per language with two distinct clues in every support language',()=>{
  expect(entries).toHaveLength(72);
  for(const {code} of languageOptions){
   expect(entries.filter(e=>e.language===code)).toHaveLength(8);
   for(const e of entries){const h=exerciseHint(bank,e,code);expect(h,e.entryId+' '+code).toBeTruthy();expect(h!.vagueHint?.length).toBeGreaterThan(8);expect(h!.hint.trim()).not.toBe(h!.vagueHint?.trim());}
  }
 });
 it('preserves native grammar and distinguishes harder spellings from common short words',()=>{
  expect(word('angry','ja').partOfSpeech).toBe('verb');
  expect(word('hungry','ja').partOfSpeech).toBe('verb');
  expect(word('thirsty','fr').partOfSpeech).toBe('verb');
  expect(word('happy','de').difficulty).toBe('hard');
  // Second review: the familiar phrase avoir soif stays playable at easy level; its visible space does not change its verb grammar.
  expect(word('thirsty','fr').difficulty).toBe('easy');
  expect(word('thirsty','ko').difficulty).toBe('easy');
  expect(word('brave','sv').hint).not.toMatch(/rätt(a)? (sak|saker)/i);
 });
});
