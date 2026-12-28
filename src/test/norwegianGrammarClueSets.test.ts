import {latestAnswer} from './readClues';
import {it,expect} from 'vitest';
import {publishedCatalog} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import source from '../../content/source/norwegian-bokmal-37.json';
import remainder from '../../content/source/norwegian-bokmal-38.json';
it('provides contextual Bokmål support while retaining all 1005 native answers and prompts',()=>{
 expect(Object.keys(source.clueSets)).toHaveLength(175);
 expect(source.entries).toHaveLength(1005);
 for(const row of source.entries){
  const e=publishedCatalog.entries.find(e=>e.entryId===row.entryId)!;
  expect(e.acceptedAnswers[0]).toBe(latestAnswer(e.entryId,row.expectedAnswer));expect(e.exercisePrompt).toBe(row.expectedPrompt);
  expect(e.supportClueKey).toBe(row.supportClueKey);
  const pair=exerciseHint(publishedCatalog,e,'nb')!;
  const expected=source.clueSets[row.supportClueKey as keyof typeof source.clueSets];
  const append=(s:string)=>row.expectedPrompt==='___'?s+' ___':s+'\n'+row.expectedPrompt;
  expect(pair).toEqual({hint:append(expected.hint),vagueHint:append(expected.vagueHint)});
  expect(pair.hint).not.toBe(pair.vagueHint);
 }
});
it('distinguishes relative time, ongoing starting points, Spanish means and English proximity',()=>{
 const sets=publishedCatalog.clueSets!;
 expect(sets['rule.sv.preposition.16'].nb?.hint).toBe('Senere enn en annen hendelse.');
 expect(sets['rule.en.preposition.7'].nb?.hint).toBe('Et kort stykke fra et annet sted.');
 expect(sets['rule.de.preposition.17'].nb?.hint).toContain('fram til nå');
 expect(sets['rule.fr.preposition.17'].nb?.hint).toContain('fram til nå');
 expect(sets['rule.es.preposition.18'].nb?.hint).toContain('Redskapet eller middelet');
});
it('keeps foreign Survivor titles distinct from Wild Kids and corrects Serbian singular in context',()=>{
 for(const row of remainder.clues){
  const e=publishedCatalog.entries.find(e=>e.entryId===row.entryId)!;
  expect(e.acceptedAnswers[0]).toBe(latestAnswer(e.entryId,row.expectedAnswer));
  expect(exerciseHint(publishedCatalog,e,'nb')).toEqual({hint:row.hint,vagueHint:row.vagueHint});
 }
 const wild=publishedCatalog.entries.find(e=>e.entryId==='pop.image.wildkids.nb')!;
 expect(wild.conceptId).toBe('pop.tv.wildkids');expect(wild.acceptedAnswers).toEqual(['WILD KIDS']);
 const sr=publishedCatalog.entries.find(e=>e.entryId===remainder.serbianCorrection.entryId)!;
 expect(sr.hint).toContain('Генитив једнине');expect(sr.acceptedAnswers).toEqual(['УЛИЦЕ']);
 expect(sr.lyricPrompt).toBe('изнад наше ＿＿＿＿＿.');
});

import additional from '../../content/source/norwegian-bokmal-39.json';
it('distinguishes motion from position and keeps 366 additional native prompts intact',()=>{
 expect(Object.keys(additional.clueSets)).toHaveLength(71);expect(additional.entries).toHaveLength(366);
 for(const row of additional.entries){
  const e=publishedCatalog.entries.find(e=>e.entryId===row.entryId)!;
  expect(e.acceptedAnswers[0]).toBe(latestAnswer(e.entryId,row.expectedAnswer));expect(e.exercisePrompt).toBe(row.expectedPrompt);
  const p=exerciseHint(publishedCatalog,e,'nb')!;
  const expected=additional.clueSets[row.supportClueKey as keyof typeof additional.clueSets];
  const append=(s:string)=>row.expectedPrompt==='___'?s+' ___':s+'\n'+row.expectedPrompt;
  expect(p).toEqual({hint:append(expected.hint),vagueHint:append(expected.vagueHint)});
 }
 expect(publishedCatalog.clueSets!['to-here'].nb?.hint).not.toBe(publishedCatalog.clueSets!['here'].nb?.hint);
 expect(publishedCatalog.clueSets!['homeward'].nb?.hint).not.toBe(publishedCatalog.clueSets!['at-home'].nb?.hint);
});
