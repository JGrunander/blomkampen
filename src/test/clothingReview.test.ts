import {describe,it,expect} from 'vitest';
import {publishedCatalog} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {languageOptions} from '@/content/languages';
const bank=publishedCatalog;
const category=bank.categories.find(c=>c.filterKey==='Kläder')!.id;
const clothes=bank.entries.filter(e=>e.categoryIds.includes(category));
describe('reviewed clothing in the existing letter game',()=>{
 it('keeps all 27 concepts and nine support languages reachable with distinct clue levels',()=>{
  expect(clothes).toHaveLength(243);
  expect(new Set(clothes.map(e=>e.conceptId)).size).toBe(27);
  for(const e of clothes)for(const {code} of languageOptions){
   const clue=exerciseHint(bank,e,code);
   expect(clue,e.entryId+' '+code).toBeTruthy();
   expect(clue!.hint.trim()).not.toBe(clue!.vagueHint?.trim());
   expect(clue!.vagueHint?.trim().length).toBeGreaterThan(8);
   expect(clue!.vagueHint).not.toMatch(/Think of clothes|Denke an die Bedeutung|文脈|文の中での言葉の意味|문맥 속에서/);
  }
 });
 it('retains the valid older Swedish necktie word and assesses native spellings independently',()=>{
  const word=(concept:string,language:string)=>clothes.find(e=>e.conceptId==='subject.clothing.'+concept&&e.language===language)!;
  expect(word('necktie','sv').displayWord).toBe('KRAVATT');
  expect(word('necktie','sv').difficulty).toBe('hard');
  expect(word('necktie','ko').difficulty).toBe('easy');
  expect(word('pajamas','de').difficulty).toBe('hard');
  expect(word('pajamas','ko').difficulty).toBe('easy');
  expect(word('belt','sv').difficulty).toBe('easy');
  expect(word('boots','en').hint).not.toMatch(/water/i);
  expect(word('tuxedo','en').hint).not.toMatch(/black/i);
 });
});
