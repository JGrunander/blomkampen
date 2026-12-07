import {describe,it,expect} from 'vitest';
import {publishedCatalog as catalog,publishedWords} from '@/content/runtime';
import {exerciseHint,equivalentEntry} from '@/content/exercises';
import {languageOptions} from '@/content/languages';
import {getHintInLanguage} from '@/utils/hintLanguageHelper';
import {wordMatchesFilter} from '@/utils/wordSelection';
const byId=(id:string)=>catalog.entries.find(e=>e.entryId===id)!;
describe('reviewed food variants and further meanings',()=>{
 it('keeps all ten legacy variants playable with every clue language',()=>{
  for(const id of ['legacy.en.0588','legacy.sr.0587','legacy.sv.0586','extension.fr.sv.0586','legacy.en.0591','legacy.sr.0590','legacy.sv.0594','extension.fr.sv.0594','legacy.en.0592','legacy.sr.0592']){
   const entry=byId(id);expect(entry.reviewStatus).toBe('published');
   // Editorial levels are language-specific: a Serbian diminutive and an
   // English compound need not have the same spelling difficulty.
   const hard=['legacy.en.0591','legacy.sv.0594','extension.fr.sv.0594','legacy.en.0592'];
   expect(entry.difficulty).toBe(hard.includes(id)?'hard':'easy');
   const word=publishedWords(entry.language).find(e=>e.entryId===id)!;
   for(const {code} of languageOptions){
    expect(exerciseHint(catalog,entry,code)?.hint.length,id+' '+code).toBeGreaterThan(4);
    expect(getHintInLanguage(word,entry.language,code).translationAvailable).toBe(true);
   }
  }
  const compound=publishedWords('sv').find(e=>e.entryId==='legacy.sv.0586')!;
  expect(wordMatchesFilter(compound,{type:'wordclass',wordClass:'särskrivning'})).toBe(true);
 });
 it('links the five new meanings to precise words in all nine languages',()=>{
  // Keep the original test ID and include languages added after the initial review.
  for(const suffix of ['0091','0128','0129','0133','0134']){
   const source=byId('legacy.sv.'+suffix);
   for(const {code} of languageOptions){const target=equivalentEntry(catalog,source,code);expect(target).not.toBeNull();expect(target!.conceptId).toBe(source.conceptId);expect(exerciseHint(catalog,source,code)?.hint).toBe(target!.hint);}
  }
  expect(equivalentEntry(catalog,byId('legacy.sv.0133'),'en')?.displayWord).toBe('BUTTON MUSHROOM');
  expect(equivalentEntry(catalog,byId('legacy.sv.0133'),'sr')?.displayWord).toBe('ШАМПИЊОН');
  expect(equivalentEntry(catalog,byId('legacy.sv.0128'),'en')?.displayWord).toBe('BILBERRY');
  expect(equivalentEntry(catalog,byId('legacy.sv.0091'),'sr')?.displayWord).toBe('КОБАСИЦА');
 });
});
