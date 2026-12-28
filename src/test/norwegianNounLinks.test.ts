import {latestClue} from './readClues';
import {it,expect} from 'vitest';
import source from '../../content/source/norwegian-bokmal-51.json';
import agreement from '../../content/source/norwegian-bokmal-52.json';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint,equivalentEntry} from '@/content/exercises';
import {formatEntryHint} from '@/content/hintOrthography';
it('links all 224 individually reviewed noun and compound meanings without new answers',()=>{
 expect(publishedWords('nb')).toHaveLength(1160);
 for(const r of source.entries){
  const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!;
  expect(e.acceptedAnswers[0]).toBe(r.expectedAnswer);expect(e.conceptId).toBe(r.expectedConceptId);
  expect(e.hint).toBe(latestClue(e,'hint',formatEntryHint(r.expectedHint,e,e.language)));
  const fixed=agreement.entries.find(p=>p.entryId===e.entryId);
  expect(e.vagueHint).toBe(latestClue(e,'vagueHint',formatEntryHint(fixed?.vagueHint??r.expectedVagueHint,e,e.language)));
  const target=equivalentEntry(publishedCatalog,e,'nb')!;expect(target.entryId).toBe(r.targetEntryId);
  expect(exerciseHint(publishedCatalog,e,'nb')).toEqual({hint:target.hint,vagueHint:target.vagueHint});
 }
});
it('uses native grammatical gender and number without revealing the answer',()=>{
 expect(agreement.entries).toHaveLength(22);
 for(const r of agreement.entries){
  const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!;
  expect(e.acceptedAnswers[0]).toBe(r.expectedAnswer);expect(e.vagueHint).toBe(latestClue(e,'vagueHint',r.vagueHint));
  expect(e.vagueHint!.toUpperCase()).not.toContain(r.expectedAnswer);
 }
});

import tenses from '../../content/source/norwegian-bokmal-53.json';
it('keeps all 39 English and Serbian forms and native sentence contexts language-specific',()=>{
 expect(tenses.entries).toHaveLength(39);
 for(const r of tenses.entries){
  const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!;
  expect(e.acceptedAnswers[0]).toBe(r.expectedAnswer);expect(e.hint).toBe(latestClue(e,'hint',r.expectedHint));expect(e.vagueHint).toBe(latestClue(e,'vagueHint',r.expectedVagueHint));
  const p=exerciseHint(publishedCatalog,e,'nb')!;
  expect(p).toEqual({hint:formatEntryHint(r.hint,e,'nb'),vagueHint:formatEntryHint(r.vagueHint,e,'nb')});
  expect(p.vagueHint.split('\n')[1]).toBe(r.expectedVagueHint.match(/«(.*)»/)![1]);
 }
});
