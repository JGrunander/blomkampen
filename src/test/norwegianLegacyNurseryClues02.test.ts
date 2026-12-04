import {describe,it,expect} from 'vitest';
import source from '../../content/source/norwegian-legacy-nursery-clues-02.json';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {getHintInLanguage} from '@/utils/hintLanguageHelper';
import type {ContentLanguage} from '@/content/validation';
const words=new Map(['sv','en','sr','fr'].flatMap(l=>publishedWords(l as ContentLanguage)).map(w=>[w.entryId,w]));
describe('remaining ordinary Bokmål clue directions found in Danish audit',()=>{
 for(const group of source.groups)for(const row of group.entries)it('resolves both selected Bokmål clues for '+row.entryId,()=>{
  const e=publishedCatalog.entries.find(e=>e.entryId===row.entryId)!;
  expect(e).toBeTruthy();expect(e.acceptedAnswers).toEqual(row.acceptedAnswers);expect(e.conceptId).toBe(group.conceptId);
  expect(exerciseHint(publishedCatalog,e,'nb')).toEqual(group.pair);
  const hints=getHintInLanguage(words.get(row.entryId)!,e.language,'nb');
  expect(hints.translationAvailable).toBe(true);expect(hints.hint).toBe(group.pair.hint);expect(hints.vagueHint).toBe(group.pair.vagueHint);
  expect(group.pair.hint).not.toBe(group.pair.vagueHint);
  for(const answer of e.acceptedAnswers)expect((group.pair.hint+' '+group.pair.vagueHint).toLocaleUpperCase('nb')).not.toContain(answer.toLocaleUpperCase('nb'));
 });
 it('keeps exact Swedish inflection and French title/name tasks separate',()=>{
  expect(source.groups.find(g=>g.id==='fox-definite')!.pair.hint).toContain('bestemt form');
  expect(source.groups.find(g=>g.id==='bear-definite')!.pair.hint).toContain('svenske');
  expect(source.groups.find(g=>g.id==='brother-french-title')!.pair.hint).toContain('første franske ordet');
  expect(source.groups.find(g=>g.id==='character-french-name')!.pair.hint).toContain('hele det franske navnet');
 });
 it('rejects unreviewed existing support instead of overwriting it',async()=>{
  const {createRequire}=await import('node:module');const require=createRequire(import.meta.url);
  const {apply}=require('../../scripts/norwegian-legacy-nursery-clues-02.cjs');
  const entries=source.groups.flatMap(g=>g.entries.map(r=>({...r,conceptId:g.conceptId,hintTranslations:{nb:{hint:'unreviewed',vagueHint:'other'}}})));
  expect(()=>apply({entries})).toThrow('Unreviewed Bokmål conflict');
 });
});
