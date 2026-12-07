import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {publishedCatalog} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
const bank=publishedCatalog;
const category=bank.categories.find(c=>c.filterKey==='Kläder')!.id;
const clothes=bank.entries.filter(e=>e.categoryIds.includes(category));
describe('reviewed clothing in the existing letter game',()=>{
 it('keeps all 27 concepts and nine support languages reachable with distinct clue levels',()=>{
  const legacyConcepts = readFileSync('content/source/shared-clothes.psv', 'utf8')
   .split('\n').filter(line => line && !line.startsWith('#'))
   .map(line => 'subject.clothing.' + line.split('|')[1].toLowerCase().replace(/ /g, '-'));
  const concepts = [...legacyConcepts, 'shared.expression.tshirt'];
  const languages = ['sv', 'en', 'sr', 'de', 'es', 'zh-Hans', 'ja', 'ko', 'fr'] as const;
  expect(new Set(concepts).size).toBe(27);
  for (const concept of concepts) for (const code of languages) {
   const matches = clothes.filter(e => e.conceptId === concept && e.language === code);
   expect(matches, `${concept} / ${code}`).toHaveLength(1);
  }
  const reviewed = clothes.filter(e => concepts.includes(e.conceptId) && languages.some(code => code === e.language));
  expect(reviewed).toHaveLength(243);
  for(const e of reviewed)for(const code of languages){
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
