import {createRequire} from 'node:module';
import {describe,it,expect} from 'vitest';
const require=createRequire(import.meta.url);
const {progressFor}=require('../../scripts/build-progress.cjs');
import {readFileSync} from 'node:fs';
const work=JSON.parse(readFileSync('docs/content-review/current-workstream.json','utf8'));
describe('authoritative progress projection',()=>{
 it('keeps completion separate from implementation and deferred device acceptance',()=>{
  const p=progressFor(work);
  expect(p.languages.fi.status).toBe('Klart för överenskommen omfattning');
  expect(p.languages.nb.status).toBe('Infört – slutkontroller återstår');
  expect(p.languages.da.status).toBe('Pågår');
  expect(p.languages.is.status).toBe('Planerat');
 });
 it('takes current counters from the latest run, not a fixed previous checkpoint',()=>{
  const changed=structuredClone(work);
  changed.languageContinuation.latestVerifiedRun.remainingOriginalEnglish400DistinctTargetsToReview=99;
  expect(progressFor(changed).counters[0]).toContain('99');
 });
 it('does not fabricate completion if recorded evidence is removed',()=>{
  const changed=structuredClone(work);changed.finnishLevelsFinal04And05.complete=false;
  expect(progressFor(changed).languages.fi.status).not.toContain('Klart');
 });
});
