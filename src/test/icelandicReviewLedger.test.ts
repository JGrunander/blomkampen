import {describe,it,expect} from 'vitest';
import {createRequire} from 'node:module';
import ledger from '../../docs/content-review/is-acceptance-queue-2026-11-14.json';
const require=createRequire(import.meta.url);
const {load,auditLedger}=require('../../scripts/audit-icelandic-review-queue.cjs') as {load:()=>unknown[];auditLedger:(b:unknown[],l:any)=>any};
describe('Is10: per-task Icelandic acceptance must fail closed',()=>{
 const original=structuredClone(ledger) as any;
 it('tracks 204 source candidates and 1262 still-open acceptance requirements',()=>{
  expect(auditLedger(load(),original)).toMatchObject({sourceTasks:204,picturedTasks:121,openChecks:1262,passedChecks:0,playableBaseTasks:0});
 });
 it('rejects changed answer before new source review',()=>{const q=structuredClone(original);q.tasks[0].source.answer='3';expect(()=>auditLedger(load(),q)).toThrow(/stale answer/);});
 it('rejects fabricated audio success with no observation',()=>{const q=structuredClone(original);q.tasks[0].checks.isISAudioListening={passed:true,evidence:null};expect(()=>auditLedger(load(),q)).toThrow(/without real attributed observation/);});
 it('requires iPad landscape evidence separately',()=>{const q=structuredClone(original);delete q.tasks[0].checks.ipadLandscape;expect(()=>auditLedger(load(),q)).toThrow(/missing review gate/);});
 it('cannot enable the public language via a source-only ledger',()=>{const q=structuredClone(original);q.activeInGame=true;expect(()=>auditLedger(load(),q)).toThrow(/cannot activate gameplay/);});
 it('includes 25 odd-onset and 16 remove-part drafts with open gates',()=>{
  const q=structuredClone(original);
  expect(q.tasks.filter((t:any)=>t.moment==='odd-onset')).toHaveLength(25);
  expect(q.tasks.filter((t:any)=>t.moment==='remove-part')).toHaveLength(16);
  for(const t of q.tasks.filter((t:any)=>t.moment==='odd-onset'||t.moment==='remove-part')){
   expect(t.source.pictures).toHaveLength(3);
   expect(new Set(t.source.pictures).size).toBe(3);
   expect(Object.values(t.checks).every((c:any)=>!c.passed&&c.evidence===null)).toBe(true);
  }
 });
 it('rejects changed order of spoken words',()=>{
  const q=structuredClone(original);
  q.tasks.find((t:any)=>t.moment==='odd-onset').source.units.reverse();
  expect(()=>auditLedger(load(),q)).toThrow(/stale answer or source/);
 });
 it('rejects fabricated compound native approval',()=>{
  const q=structuredClone(original);
  q.tasks.find((t:any)=>t.moment==='remove-part').checks.nativeCompoundMeaning={passed:true,evidence:null};
  expect(()=>auditLedger(load(),q)).toThrow(/without real attributed observation/);
 });
});
