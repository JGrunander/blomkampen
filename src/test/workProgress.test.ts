import {createRequire} from 'node:module';
import {describe,it,expect} from 'vitest';
type HistoryIdentity={id:string;workstream?:string};
const require=createRequire(import.meta.url);
const {progressFor,assertRunMatches}=require('../../scripts/build-progress.cjs');
import {readFileSync} from 'node:fs';
const currentWork=JSON.parse(readFileSync('docs/content-review/current-workstream.json','utf8'));
// These baseline scenarios explicitly exercise ongoing Danish work. Keep that
// fixture independent of the live ordinary queue advancing to another locale.
const work={...currentWork,
 activeLanguageSequence:{...currentWork.activeLanguageSequence,activeLocale:'da'},
 languageContinuation:{...currentWork.languageContinuation,current:'da',
  latestVerifiedRun:{...currentWork.languageContinuation.latestVerifiedRun,complete:false}},
};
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
it('reports oral runs separately and rejects missing oral checkpoints or inflated catalogue counts',()=>{
 const word={id:'word',date:'2026-11-11',language:'sv',outcome:'Sparat',summary:'Ord',remaining:'Nästa',newEntries:0,reviewedPairs:0,publishedEntries:1};
 const sound={...word,id:'oral',workstream:'sound-play',baseTasks:344,variants:344};
 const w={languageContinuation:{current:'sv',latestCheckpoint:'word'},soundPlayContinuation:{activeLocale:'sv',latestCheckpoint:'oral',order:['sv'],languages:{sv:{baseTasks:344}}}};
 const bank={entries:[{language:'sv'}]};
 expect(progressFor(w,[word,sound]).runs.map(r=>r.id)).toEqual(['word']);
 expect(progressFor(w,[word,sound]).soundPlay.runs.map(r=>r.id)).toEqual(['oral']);
 expect(()=>assertRunMatches(w,[word],bank)).toThrow('Ljudleksöversikten');
 expect(()=>assertRunMatches(w,[word,sound],bank)).not.toThrow();
 expect(()=>assertRunMatches(w,[word,{...sound,newEntries:344}],bank)).toThrow('newEntries:0');
 expect(()=>assertRunMatches(w,[word,{...sound,baseTasks:1000}],bank)).toThrow('grunduppgifter');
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

it('reports object-sound moment counts separately from the full English bank',()=>{
 const history=JSON.parse(readFileSync('docs/content-review/overview-runs.json','utf8'));
 const row=history.find((r:HistoryIdentity)=>r.id==='objectSoundFix20261112');
 expect(row.objectSoundBaseTasks).toBe(13);expect(row.objectSoundVariants).toBe(13);
 expect(row.baseTasks).toBe(596);expect(row.variants).toBe(4597);
});

it('records independently checkpointed clue repairs without moving the vocabulary queue or inflating totals',()=>{
 const w={languageContinuation:{latestCheckpoint:'repair',current:'da',order:['da','nb']},ordinaryWorkstream20261112:{latestCheckpoint:'repair'}};
 const row={id:'repair',date:'2026-11-12T00:00:00Z',language:'nb',workstream:'clue-repair',newEntries:0,reviewedPairs:70,publishedEntries:1,outcome:'Rättat',summary:'Ledtrådar',remaining:'Enhetskontroll'};
 const bank={entries:[{language:'da'},{language:'nb'}]};
 expect(()=>assertRunMatches(w,[row],bank)).not.toThrow();expect(progressFor(w,[row]).active).toBe('da');
 expect(()=>assertRunMatches(w,[{...row,newEntries:1}],bank)).toThrow('arbetsspråk');
 expect(()=>assertRunMatches(w,[{...row,reviewedPairs:0}],bank)).toThrow('arbetsspråk');
 expect(()=>assertRunMatches({...w,ordinaryWorkstream20261112:{latestCheckpoint:'other'}},[row],bank)).toThrow('arbetsspråk');
 expect(()=>assertRunMatches(w,[{...row,workstream:'vocabulary'}],bank)).toThrow('arbetsspråk');
 expect(()=>assertRunMatches(w,[{...row,publishedEntries:2}],bank)).toThrow('antal stämmer inte');
 expect(()=>assertRunMatches(w,[{...row,language:'unavailable',publishedEntries:0}],bank)).toThrow('arbetsspråk');
});

it('projects GUI checkpoint separately and preserves the vocabulary checkpoint and history',()=>{
 const w=structuredClone(work);
 const before=JSON.stringify(w);
 const p=progressFor(w);
 expect(p.gui.checkpoint).toBe(w.ordinaryWorkstream20261112.latestGuiCheckpoint);
 expect(p.checkpoint).toBe(w.languageContinuation.latestCheckpoint);
 expect(p.gui).not.toHaveProperty('newEntries');
 expect(p.gui).not.toHaveProperty('reviewedPairs');
 expect(JSON.stringify(w)).toBe(before);
});
it('does not invent a GUI checkpoint from a vocabulary or sound checkpoint',()=>{
 const w=structuredClone(work);delete w.ordinaryWorkstream20261112;
 expect(progressFor(w).gui).toBeNull();
});
it.each(['id','date','scope','next'])('rejects incomplete or mismatched GUI metadata: %s',field=>{
 const w=structuredClone(work);
 w.ordinaryWorkstream20261112.latestGuiRun[field]=field==='date'?'not-a-date':field==='id'?'other':'';
 delete w.ordinaryWorkstream20261112.latestGuiRun.overview;
 expect(()=>progressFor(w)).toThrow('GUI-kontrollpunkt');
});
it('can project reviewed overview wording without exposing the full technical report',()=>{
 const w=structuredClone(work);
 w.ordinaryWorkstream20261112.latestGuiRun.overview={summary:'Inställningar rättade.',remaining:'Pekskärm återstår.'};
 expect(progressFor(w).gui.summary).toBe('Inställningar rättade.');
 expect(progressFor(w).gui.remaining).toBe('Pekskärm återstår.');
});

it('projects the user-completed sound/fullscreen block without certifying device acceptance',()=>{
 const changed=structuredClone(work);
 changed.controlsSizeAfterBabblarna.status='manually-completed-by-user-removed-from-remaining-work';
 const control=progressFor(changed).stages.find((s:{title:string})=>s.title==='Ljud- och fullskärmsknappar');
 expect(control.status).toBe('Manuellt klart');expect(control.remaining).toContain('slutöversynen');
 expect(progressFor(changed).languages.da.status).toBe('Pågår');
 changed.controlsSizeAfterBabblarna.status='planned-not-started';
 expect(progressFor(changed).stages.find((s:{title:string})=>s.title.includes('Ljud-')).status).toBe('Planerat');
});

it('shows the approved ordinary language queue and omits the retired Babblarna work',()=>{
 const progress=progressFor(currentWork);
 const planned=['uk','ar','prs','ps','so','ti'];
 expect(Object.keys(progress.languages).slice(-7)).toEqual(['en-AU',...planned]);
 expect(currentWork.languageContinuation.order).toEqual(currentWork.activeLanguageSequence.orderedLocales);
 for(const code of planned) expect(progress.languages[code].status).toBe('Planerat');
 expect(progress.stages.some((stage:{title:string})=>stage.title.includes('Babblarna'))).toBe(false);
 expect(progress.stages.find((stage:{title:string})=>stage.title.startsWith('Stor slutöversyn')).remaining)
  .toBe('Efter språkbygget. Öppna röst- och enhetskontroller ingår.');
 expect(currentWork.fullReviewAfterControls.afterTask).toBe('activeLanguageSequence');
});

it('enforces explicit Bornholmslek counters in every saved historical row, not only the latest',()=>{
 const runs=JSON.parse(readFileSync('docs/content-review/overview-runs.json','utf8'));
 const oral=runs.filter((run:HistoryIdentity)=>run.workstream==='sound-play');
 expect(oral.length).toBeGreaterThan(50);
 expect(oral.find((run:HistoryIdentity)=>run.id==='soundPlayJa01ExplicitMoraAndMemoryQA')?.reviewedPairs).toBe(0);
 expect(()=>progressFor(work,runs)).not.toThrow();
 const old={...oral[0],id:'independent-history-guard'};
 expect(()=>progressFor(work,[old])).not.toThrow();
 expect(()=>progressFor(work,[{...old,reviewedPairs:undefined}])).toThrow('reviewedPairs:0');
 expect(()=>progressFor(work,[{...old,newEntries:undefined}])).toThrow('newEntries:0');
 expect(()=>progressFor(work,[{...old,reviewedPairs:1}])).toThrow('reviewedPairs:0');
 expect(()=>progressFor(work,[{...old,baseTasks:undefined}])).toThrow('grunduppgifter');
 expect(()=>progressFor(work,[{...old,variants:undefined}])).toThrow('grunduppgifter');
});
it('keeps the Icelandic source QA distinct from playable language activation',()=>{
 const sound=work.soundPlayContinuation;
 expect(progressFor(work).soundPlay.active).toBe(sound.activeLocale);
 expect(sound.languages.is.complete).toBe(false);
 expect(sound.languages.is.baseTasks).toBe(0);
 expect(sound.languages.is.variants).toBe(0);
 const draftTotal=Object.values(sound.languages.is.draftMoments).reduce((sum:number,n)=>sum+Number(n),0);
 expect(draftTotal).toBeGreaterThan(0);expect(sound.languages.is.draftBaseTasks).toBe(draftTotal);
 const history=JSON.parse(readFileSync('docs/content-review/overview-runs.json','utf8'));
 const latest=history.find((run:HistoryIdentity)=>run.id===sound.languages.is.latestCheckpoint);
 expect(latest?.language).toBe('is');
 expect(latest?.newEntries).toBe(0);
 expect(latest?.reviewedPairs).toBe(0);
 expect(latest?.baseTasks).toBe(0);
 expect(latest?.variants).toBe(0);
 expect(latest?.draftBaseTasks).toBe(draftTotal);
 expect(latest?.actualAudioVerified).toBe(false);
 expect(latest?.physicalIPadVerified).toBe(false);
});

it('keeps historical GUI language order separate from the current ordinary queue',()=>{
 const p=progressFor(currentWork);
 expect(p.gui.checkpoint).toBe(currentWork.ordinaryWorkstream20261112.latestGuiCheckpoint);
 let historical=currentWork.ordinaryWorkstream20261112.latestGuiRun;
 while(historical && historical.id!=='uiHistoricalGuiNext01') historical=historical.previousGuiRun;
 expect(historical.id).toBe('uiHistoricalGuiNext01');
 expect(historical.overview.remaining).toContain('senaste ordinarie språkcheckpoint');
 expect(historical.overview.remaining).not.toContain('Danskt språkbygge fortsätter');
 expect(historical.previousGuiRun.id).toBe('uiIndependentWorkstreams01');
 expect(historical.previousGuiRun.overview.remaining).toContain('Danskt språkbygge');
 expect(p.checkpoint).toBe(currentWork.languageContinuation.latestCheckpoint);
});

