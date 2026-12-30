import {describe,it,expect} from 'vitest';
import {publishedCatalog} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {languageOptions} from '@/content/languages';
const bank=publishedCatalog;
const category=bank.categories.find(c=>c.filterKey==='Yrken')!.id;
const jobs=bank.entries.filter(e=>e.categoryIds.includes(category)&&!e.entryId.startsWith('everyday.'));
describe('reviewed job clues and language-specific levels',()=>{
 it('retains all 26 meanings and supplies distinct direct and indirect clues in every support language',()=>{
  expect(jobs).toHaveLength(234);expect(new Set(jobs.map(e=>e.conceptId)).size).toBe(26);
  for(const {code} of languageOptions){
   const native=jobs.filter(e=>e.language===code);
   expect(new Set(native.map(e=>e.vagueHint)).size).toBe(26);
   for(const source of jobs){const clue=exerciseHint(bank,source,code);expect(clue,source.entryId+' '+code).toBeTruthy();expect(clue!.hint).not.toBe(clue!.vagueHint);expect(clue!.vagueHint?.length).toBeGreaterThan(12);}
  }
 });
 it('distinguishes long spellings from short familiar words without treating all short words as easy',()=>{
  const word=(key:string,language:string)=>jobs.find(e=>e.conceptId==='subject.job.'+key&&e.language===language)!;
  expect(word('bus-driver','sv').difficulty).toBe('hard');
  expect(word('hairdresser','en').difficulty).toBe('hard');
  expect(word('journalist','ko').difficulty).toBe('easy');
  expect(word('journalist','ja').difficulty).toBe('easy');
  expect(word('diplomat','ko').difficulty).toBe('hard');
  expect(word('diplomat','en').hint).not.toMatch(/abroad/i);
  expect(word('archaeologist','en').hint).not.toMatch(/^digs up/i);
 });
});
