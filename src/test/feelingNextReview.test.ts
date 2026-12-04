import {describe,it,expect} from 'vitest';
import {publishedCatalog} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {languageOptions} from '@/content/languages';
const bank=publishedCatalog;
const concepts=['calm','excited','proud','nervous','embarrassed','surprised','lonely','grateful'];
const entries=bank.entries.filter(e=>concepts.some(k=>e.conceptId==='shared.feeling.'+k));
const word=(key:string,language:string)=>entries.find(e=>e.conceptId==='shared.feeling.'+key&&e.language===language)!;
describe('reviewed feeling meanings and support clues',()=>{
 it('uses the correct native meaning and both clues for every support-language pair',()=>{
  expect(entries).toHaveLength(72);
  const reversed={...bank,entries:[...bank.entries].reverse()};
  for(const source of entries)for(const {code} of languageOptions){
   const peer=entries.find(e=>e.conceptId===source.conceptId&&e.language===code)!;
   const h=exerciseHint(bank,source,code),r=exerciseHint(reversed,source,code);
   expect(h,source.entryId+' '+code).toBeTruthy();
   expect(h!.hint).toBe(peer.hint);expect(h!.vagueHint).toBe(peer.vagueHint);
   expect(r?.hint).toBe(h!.hint);expect(r?.vagueHint).toBe(h!.vagueHint);
   expect(h!.hint).not.toBe(h!.vagueHint);
  }
 });
 it('distinguishes loneliness from being physically alone and preserves local word forms',()=>{
  expect(word('lonely','sv').hint).not.toMatch(/utan sällskap/i);
  expect(word('lonely','sv').vagueHint).toMatch(/även när andra är i närheten/i);
  expect(word('proud','sv').hint).toMatch(/någon annan/);
  expect(word('proud','en').difficulty).toBe('easy');
  expect(word('excited','de').difficulty).toBe('hard');
  expect(word('excited','zh-Hans').partOfSpeech).toBe('verb');
  expect(word('nervous','ja').partOfSpeech).toBe('verb');
 });
});
