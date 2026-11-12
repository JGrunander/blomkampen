import {describe,it,expect} from 'vitest';
import source from '../../content/source/norwegian-legacy-nursery-clues-01.json';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {getHintInLanguage} from '@/utils/hintLanguageHelper';
import {wordMatchesFilter} from '@/utils/wordSelection';
import type {ContentLanguage} from '@/content/validation';
describe('reviewed Bokmål support for older nursery concepts',()=>{
 it('resolves all70 explicit checked answer rows andboth actual clue choices on the selected language',()=>{
  let n=0;const ids=new Set<string>();
  const words=new Map(['de','es','zh-Hans','ja','ko'].flatMap(l=>publishedWords(l as ContentLanguage)).map(w=>[w.entryId,w]));
  for(const g of source.groups)for(const checked of g.entries){
   const e=publishedCatalog.entries.find(e=>e.entryId===checked.entryId)!;expect(e).toBeTruthy();
   expect(e.conceptId).toBe(g.conceptId);expect(e.language).toBe(checked.language);expect(e.acceptedAnswers).toEqual(checked.acceptedAnswers);
   expect(exerciseHint(publishedCatalog,e,'nb')).toEqual(g.pair);
   const result=getHintInLanguage(words.get(e.entryId)!,e.language,'nb');expect(result.translationAvailable).toBe(true);expect(result.hint).toBe(g.pair.hint);expect(result.vagueHint).toBe(g.pair.vagueHint);
   expect(ids.has(e.entryId)).toBe(false);ids.add(e.entryId);n++;
   expect(wordMatchesFilter(words.get(e.entryId)!,{type:'wordclass',wordClass:'substantiv'})).toBe(true);
   expect(wordMatchesFilter(words.get(e.entryId)!,{type:'category',categoryKey:'Barnvisor'})).toBe(false);
   expect(g.pair.hint).not.toBe(g.pair.vagueHint);
   for(const a of e.acceptedAnswers)expect((g.pair.hint+' '+g.pair.vagueHint).toLocaleUpperCase('nb')).not.toContain(a.toLocaleUpperCase('nb'));
  }
  expect(n).toBe(70);expect(source.groups).toHaveLength(15);expect(new Set(source.groups.map(g=>g.conceptId)).size).toBe(14);
 });
 it('keeps religious titles distinct from full monk nouns and everyday family relations',()=>{
  const title=source.groups.find(g=>g.id==='0459-title')!,member=source.groups.find(g=>g.id==='0459-member')!;
  expect(title.entries.map(e=>e.language)).toEqual(['de','es']);expect(title.pair.hint).toContain('tiltaleord');expect(title.pair.vagueHint).toContain('ikke fornavnet');
  expect(member.entries.map(e=>e.acceptedAnswers[0])).toEqual(['修士','しゅうどうし','수도사']);expect(member.pair.hint).toContain('kloster');expect(member.pair.hint).not.toContain('søsken');
 });
 it('uses a pastry-specific profession anddoes not print the character name',()=>{
  expect(source.groups.find(g=>g.id==='0457')!.pair.hint).toContain('konfekt');
  expect(source.groups.find(g=>g.id==='0460')!.pair.hint).not.toContain('Pippi');
 });
});
