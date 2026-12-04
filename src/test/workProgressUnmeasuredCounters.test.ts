import {it,expect} from 'vitest';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {progressFor,assertRunMatches}=require('../../scripts/build-progress.cjs');
const row={id:'unmeasured-sound',date:'2026-11-14T14:00:00.000Z',language:'fi',workstream:'sound-play',outcome:'Källarbete sparat',summary:'Uppgifter, ingen ny omräkning',remaining:'Omräkning och röstprov kvarstår',newEntries:0,reviewedPairs:0,publishedEntries:null,baseTasks:null,variants:null,counterScope:'Totalsiffror ännu inte runtime-inventerade.'};
it('preserves explicit documented unmeasured totals without inventing sound counts',()=>{
 expect(()=>progressFor({},[row])).not.toThrow();
 expect(row.baseTasks).toBeNull();expect(row.variants).toBeNull();
 expect(()=>progressFor({},[{...row,baseTasks:0,variants:0}])).not.toThrow();
});
it('still rejects missing, negative, noninteger or undocumented sound totals and mixed ordinary counters',()=>{
 for(const key of ['baseTasks','variants'] as const){
  const missing:{[key:string]:unknown}={...row};delete missing[key];
  expect(()=>progressFor({},[missing])).toThrow('grunduppgifter/varianter');
  for(const bad of [-1,1.5,'30',undefined])expect(()=>progressFor({},[{...row,[key]:bad}])).toThrow();
 }
 for(const counterScope of ['',undefined])expect(()=>progressFor({},[{...row,counterScope}])).toThrow('grunduppgifter/varianter');
 expect(()=>progressFor({},[{...row,newEntries:1}])).toThrow('newEntries:0');
 expect(()=>progressFor({},[{...row,reviewedPairs:1}])).toThrow('reviewedPairs:0');
});
it('keeps latest unmeasured totals separate from historical reference counts while rejecting measured mismatches',()=>{
 const ordinary={id:'ordinary',language:'da',publishedEntries:0,newEntries:0,reviewedPairs:0};
 const work={languageContinuation:{current:'da',latestCheckpoint:'ordinary'},soundPlayContinuation:{activeLocale:'fi',latestCheckpoint:row.id,languages:{fi:{baseTasks:833}}}};
 const bank={entries:[]};
 expect(()=>assertRunMatches(work,[ordinary,row],bank)).not.toThrow();
 expect(()=>assertRunMatches(work,[ordinary,{...row,baseTasks:834,variants:3834}],bank)).toThrow('grunduppgifter stämmer');
 expect(()=>assertRunMatches(work,[ordinary,{...row,baseTasks:833,variants:3833}],bank)).not.toThrow();
});
