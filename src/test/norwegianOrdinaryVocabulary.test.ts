import {latestClue} from './readClues';
import {it,expect} from 'vitest';
import source from '../../content/source/norwegian-bokmal-49.json';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint,equivalentEntry} from '@/content/exercises';
import {formatEntryHint} from '@/content/hintOrthography';
import {gameplayWordLevel} from '@/utils/wordLevels';
import {wordMatchesFilter} from '@/utils/wordSelection';
import type {ContentLanguage} from '@/content/validation';
it('publishes 80 individually assessed new answers with both clues in all 11 clue languages',()=>{
 const words=publishedWords('nb');expect(words).toHaveLength(1160);
 expect(source.items).toHaveLength(80);
 for(const row of source.items){
  const e=publishedCatalog.entries.find(e=>e.entryId===row.entryId)!,word=words.find(w=>w.entryId===row.entryId)!;
  expect(e.acceptedAnswers).toEqual([row.word]);expect(e.categoryIds).toEqual(row.categoryIds);expect(e.partOfSpeech).toBe(row.partOfSpeech);
  expect(row.levelReason.length).toBeGreaterThan(30);
  for(const language of Object.keys(publishedCatalog.languageVariants) as ContentLanguage[]){
   const expected=language==='nb'?row:(row.clues as Record<string,{hint:string;vagueHint:string}>)[language];
   const p=exerciseHint(publishedCatalog,e,language)!;
   expect(p).toEqual({hint:formatEntryHint(expected.hint,e,language),vagueHint:formatEntryHint(expected.vagueHint,e,language)});
   expect(p.hint).not.toBe(p.vagueHint);
   for(const hint of [p.hint,p.vagueHint])expect(gameplayWordLevel({...word,hint},'nb')).toBe(row.level);
  }
  for(const c of e.categoryIds)expect(wordMatchesFilter(word,{type:'category',categoryKey:'id:'+c})).toBe(true);
  const original=publishedCatalog.entries.find(e=>e.entryId===row.sourceEntryId)!;
  expect(equivalentEntry(publishedCatalog,original,'nb')?.entryId).toBe(row.entryId);
 }
});
it('keeps distinct temperatures, crawl motions and colliding noun spellings separate',()=>{
 const entry=(w:string)=>publishedCatalog.entries.find(e=>e.language==='nb'&&e.acceptedAnswers[0]===w)!;
 expect(entry('LUNKEN').conceptId).toBe('beginner.fr.20261104.basic.adjective.warm');
 expect(entry('KRABBE').conceptId).toBe('vocabulary.fi.20261105.verb.crawl');
 expect(entry('KRYPE').conceptId).toBe('beginner.fr.20261104.basic.verb.crawl');
 expect(entry('KLIPPE').partOfSpeech).not.toBe('verb');
 expect(entry('HUSKE').partOfSpeech).not.toBe('verb');
 const ordinary=publishedCatalog.entries.filter(e=>e.language==='nb'&&e.exerciseType==='vocabulary'&&!e.exerciseKey);
 expect(new Set(ordinary.map(e=>e.acceptedAnswers[0])).size).toBe(ordinary.length);
});

import links from '../../content/source/norwegian-bokmal-50.json';
it('resolves all 261 reviewed source meanings to unique existing Bokmål entries',()=>{
 expect(links.entries).toHaveLength(261);
 for(const row of links.entries){
  const e=publishedCatalog.entries.find(e=>e.entryId===row.entryId)!;
  expect(e.acceptedAnswers[0]).toBe(row.expectedAnswer);expect(e.conceptId).toBe(row.expectedConceptId);
  expect(e.hint).toBe(latestClue(e,'hint',formatEntryHint(row.expectedHint,e,e.language)));
  expect(e.vagueHint).toBe(latestClue(e,'vagueHint',formatEntryHint(row.expectedVagueHint,e,e.language)));
  const target=equivalentEntry(publishedCatalog,e,'nb')!;expect(target.entryId).toBe(row.targetEntryId);
  expect(target.acceptedAnswers[0]).toBe(row.expectedTargetAnswer);
  expect(exerciseHint(publishedCatalog,e,'nb')).toEqual({hint:target.hint,vagueHint:target.vagueHint});
 }
});
it('does not use cognate spelling as proof of the lexical meaning',()=>{
 const large=links.entries.find(e=>e.expectedAnswer==='LARGE')!;
 const fin=links.entries.find(e=>e.expectedAnswer==='FIN')!;
 expect(large.expectedTargetAnswer).toBe('BRED');expect(fin.expectedTargetAnswer).toBe('TYNN');
 const holds=links.entries.find(e=>e.expectedAnswer==='쥐다')!;expect(holds.expectedTargetAnswer).toBe('HOLDE');
});
