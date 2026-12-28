import {latestAnswer,latestClue} from './readClues';
import {it,expect} from 'vitest';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {formatEntryHint} from '@/content/hintOrthography';
import {wordClassExplanations} from '@/content/wordClassExplanations';
import particles from '../../content/source/norwegian-bokmal-46.json';
import pronouns from '../../content/source/norwegian-bokmal-47.json';
it('preserves all 560 answers and native contexts and supplies two independent Norwegian clues',()=>{
 expect(publishedWords('nb')).toHaveLength(1160);
 for(const source of [particles,pronouns])for(const row of source.entries){
  const e=publishedCatalog.entries.find(e=>e.entryId===row.entryId)!;
  expect(e.acceptedAnswers[0]).toBe(latestAnswer(e.entryId,row.expectedAnswer));expect(e.exercisePrompt).toBe(row.expectedPrompt);
  const expected=(source.clueSets as Record<string,{hint:string;vagueHint:string}>)[row.supportClueKey];
  const p=exerciseHint(publishedCatalog,e,'nb')!;
  expect(p).toEqual({hint:expected.hint+'\n'+row.expectedPrompt,vagueHint:expected.vagueHint+'\n'+row.expectedPrompt});
  expect(p.hint).not.toBe(p.vagueHint);
 }
});
it('matches Korean final-consonant conditions to every reviewed native word before the gap',()=>{
 const expected:Record<string,boolean>={'0':true,'1':false,'2':true,'3':false,'4':true,'5':false,'12':false,'13':true};
 for(const row of particles.entries){
  const index=row.supportClueKey.replace('rule.ko.particle.','');if(!(index in expected))continue;
  const preceding=row.expectedPrompt.split('___')[0].trim().slice(-1).charCodeAt(0);
  expect(preceding>=0xac00&&preceding<=0xd7a3).toBe(true);
  expect((preceding-0xac00)%28!==0,row.entryId).toBe(expected[index]);
 }
});
it('keeps Japanese restrictive negatives and Korean recipient registers separate',()=>{
 const c=publishedCatalog.clueSets!;
 expect(c['rule.ja.particle.17'].nb?.hint).toContain('nektende');
 expect(c['rule.ko.particle.9'].nb?.hint).toContain('muntlig');
 expect(c['rule.ko.particle.10'].nb?.hint).toContain('respektfull');
 expect(c['foundation.fi.pronoun.third-person'].nb?.hint).toContain('uansett kjønn');
});

import native from '../../content/source/norwegian-bokmal-48.json';
it('preserves both source contexts for all 111 native grammar exercises',()=>{
 const tail=(s:string)=>s.slice(s.indexOf('\n')+1);
 for(const r of native.entries){
  const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!;
  expect(e.acceptedAnswers[0]).toBe(latestAnswer(e.entryId,r.expectedAnswer));
  expect(e.hint).toBe(latestClue(e,'hint',formatEntryHint(r.expectedHint,e,e.language)));expect(e.vagueHint).toBe(latestClue(e,'vagueHint',formatEntryHint(r.expectedVagueHint,e,e.language)));
  const p=exerciseHint(publishedCatalog,e,'nb')!;
  expect(tail(p.hint)).toBe(tail(e.hint));expect(tail(p.vagueHint)).toBe(tail(e.vagueHint!));
  expect(p).toEqual({hint:formatEntryHint(r.hint,e,'nb'),vagueHint:formatEntryHint(r.vagueHint,e,'nb')});
 }
});

it('provides Norwegian explanations for all 19 word-class information panels',()=>{
 expect(Object.keys(wordClassExplanations)).toHaveLength(19);
 for(const explanation of Object.values(wordClassExplanations))expect(explanation.nb?.length).toBeGreaterThan(50);
});
