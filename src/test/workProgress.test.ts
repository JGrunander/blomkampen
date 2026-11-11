import {createRequire} from 'node:module';
import {describe,it,expect} from 'vitest';
const require=createRequire(import.meta.url);
const {progressFor,assertRunMatches}=require('../../scripts/build-progress.cjs');
import {readFileSync} from 'node:fs';
const work=JSON.parse(readFileSync('docs/content-review/current-workstream.json','utf8'));
describe('authoritative progress projection',()=>{
 it('keeps completion separate from implementation and deferred device acceptance',()=>{
  const p=progressFor(work);
  expect(p.languages.fi.status).toBe('Utökning införd – slutkontroller återstår');
  expect(p.languages.fi.remaining).toContain('0');
  expect(p.languages.nb.status).toBe('Utökning införd – slutkontroller återstår');expect(p.languages.nb.remaining).toContain('0');
  expect(p.languages.da.status).toBe('Pågår');
  expect(p.languages.is.status).toBe('Planerat');
 });
 it('takes current counters from the latest run, not a fixed previous checkpoint',()=>{
  const changed=structuredClone(work);
  changed.activeLanguageSequence.activeLocale='da';
  changed.languageContinuation.latestVerifiedRun.remainingOriginalEnglish400DistinctTargetsToReview=99;
  expect(progressFor(changed).counters[0]).toContain('99');
 });
 it('does not fabricate completion if recorded evidence is removed',()=>{
  const changed=structuredClone(work);changed.finnishLevelsFinal04And05.complete=false;
  expect(progressFor(changed).languages.fi.status).not.toContain('Klart');
 });
});

it('rejects unreported checkpoints and totals that differ from the actual built bank',()=>{
 const w={languageContinuation:{latestCheckpoint:'run-2',current:'da'}};
 const bank={entries:[{language:'da'},{language:'da'}]};
 expect(()=>assertRunMatches(w,[],bank)).toThrow('saknar senaste');
 expect(()=>assertRunMatches(w,[{id:'run-2',language:'da',publishedEntries:1}],bank)).toThrow('antal stämmer inte');
 expect(()=>assertRunMatches(w,[{id:'run-2',language:'da',publishedEntries:2}],bank)).not.toThrow();
});
it('keeps run history newest first and rejects duplicate IDs without inflating counts',()=>{
 const old={id:'one',date:'2026-11-08',language:'da',outcome:'Sparat',summary:'Granskat',remaining:'Nästa',newEntries:0,reviewedPairs:160,publishedEntries:10};
 const latest={...old,id:'two',date:'2026-11-09',newEntries:2,reviewedPairs:0,publishedEntries:12};
 expect(progressFor(work,[old,latest]).runs.map(r=>r.id)).toEqual(['two','one']);
 expect(progressFor(work,[old,latest]).runs[1].newEntries).toBe(0);
 expect(()=>progressFor(work,[old,old])).toThrow('duplicate');
});

it('does not infer Norwegian acceptance merely from zero remaining planned tasks',()=>{const pending=structuredClone(work);pending.newLanguageGrammarExpansion.norwegian.contentComplete=false;pending.newLanguageGrammarExpansion.norwegian.complete=false;expect(progressFor(pending).languages.nb.status).toBe('Pågår – grammatikutökning');});

it('shows the current language next step without reviving obsolete blanket work',()=>{const changed=structuredClone(work);changed.languageContinuation.latestVerifiedRun.next='Verifiera lokala sångkontexter; nivåmålet är redan uppnått.';expect(progressFor(changed).languages.da.remaining).toBe(changed.languageContinuation.latestVerifiedRun.next);});
