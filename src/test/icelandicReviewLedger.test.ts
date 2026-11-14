import {describe,it,expect} from 'vitest';
import {createRequire} from 'node:module';
import ledger from '../../docs/content-review/is-acceptance-queue-2026-11-14.json';
const require=createRequire(import.meta.url);
const {load,auditLedger}=require('../../scripts/audit-icelandic-review-queue.cjs') as {load:()=>unknown[];auditLedger:(b:unknown[],l:any)=>any};
describe('Is10: per-task Icelandic acceptance must fail closed',()=>{
 const original=structuredClone(ledger) as any;
 it('tracks 163 source candidates and 975 still-open acceptance requirements',()=>{
  expect(auditLedger(load(),original)).toMatchObject({sourceTasks:163,picturedTasks:80,openChecks:975,passedChecks:0,playableBaseTasks:0});
 });
 it('rejects changed answer before new source review',()=>{const q=structuredClone(original);q.tasks[0].source.answer='3';expect(()=>auditLedger(load(),q)).toThrow(/stale answer/);});
 it('rejects fabricated audio success with no observation',()=>{const q=structuredClone(original);q.tasks[0].checks.isISAudioListening={passed:true,evidence:null};expect(()=>auditLedger(load(),q)).toThrow(/without real attributed observation/);});
 it('requires iPad landscape evidence separately',()=>{const q=structuredClone(original);delete q.tasks[0].checks.ipadLandscape;expect(()=>auditLedger(load(),q)).toThrow(/missing review gate/);});
 it('cannot enable the public language via a source-only ledger',()=>{const q=structuredClone(original);q.activeInGame=true;expect(()=>auditLedger(load(),q)).toThrow(/cannot activate gameplay/);});
});
