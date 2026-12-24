import {it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import pictures from '@/content/swedishListeningPictures.json';
import {soundPlayPictures} from '@/content/swedishSoundPlayWords';
import {playableSoundRounds} from '@/content/playableSoundRounds';

const report=JSON.parse(readFileSync('docs/content-review/sound-play-sv-06.json','utf8'));
const digest=(text:string)=>createHash('sha256').update(text).digest('hex');

it('ties all400 assessed captions to the inspected atlas2–5 pixels and positions',()=>{
 expect(report.entries).toHaveLength(400);
 expect(report.entries.map(e=>e.index)).toEqual(Array.from({length:400},(_,i)=>i+200));
 expect(report.entries.filter(e=>e.decision==='changed')).toHaveLength(65);
 for(const e of report.entries){
  expect(pictures[e.index]).toEqual([e.after,e.symbol]);
  expect(e.tile).toBe(e.index%100);
  expect(e.sprite).toBe(`src/assets/bornholmslek/bilder-${Math.floor(e.index/100)}.webp`);
 }
 for(const [path,sha]of Object.entries(report.atlasHashes)){
  const bytes=readFileSync(path);
  expect(createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex')).toBe(sha);
 }
});

it('preserves all1300 distinct targets',()=>{
 expect(pictures).toHaveLength(1000);
 expect(new Set(pictures.map(r=>r[0])).size).toBe(1000);
 expect(Object.keys(soundPlayPictures)).toHaveLength(1300);
});

it('corrects the observed feeding,moon,antenna and spelling examples in actual target keys',()=>{
 for(const [index,label]of [[411,'person som matar ett spädbarn med flaska'],[366,'avtagande månskära'],[523,'parabolantenn'],[496,'bumerang']] as const){
  expect(pictures[index][0]).toBe(label);
  expect(soundPlayPictures[label]).toBe(pictures[index][1]);
 }
 expect(pictures[404][0]).toBe('amning');
 expect(pictures[448][0]).toBe('satellit');
 expect(soundPlayPictures['boomerang']).toBeUndefined();
 expect(soundPlayPictures['person ammar spädbarn']).toBeUndefined();
});

it('keeps the historical main path unchanged',()=>{
 // This name is kept for report identity. The old 12 November digest describes
 // a picture-only historical snapshot, not the subsequently approved live banks.
 // Never bless the observed all-path output: the separate manifest freezes the
 // approved base, source IDs, per-stage lengths and explicitly reviewed delta.
 const plan=JSON.parse(readFileSync('docs/content-review/sv-all-path-20261206.json','utf8'));
 expect(report.mainPath.rawRows).toBe(plan.historical.rawRows);
 expect(report.mainPath.variants).toBe(plan.historical.uniqueKeys);
 expect(report.mainPath.identityDigest).toBe(plan.historical.identityDigest);
 const stages=['listen','rhyme','sentence','syllables','compounds','removePart','onset','oddOnset','ending','phonemes'] as const;
 expect(plan.stages.map((s:{mode:string})=>s.mode)).toEqual([...stages]);
 const banks=stages.map(mode=>playableSoundRounds('sv',mode));
 for(const [i,bank] of banks.entries())expect(bank.length,stages[i]).toBe(plan.stages[i].rawRows+(stages[i]==='ending'?plan.expectedRestUniqueIdDelta+plan.expectedFollowupUniqueIdDelta:stages[i]==='rhyme'?plan.rhymeFollowup.expectedRawDirectDelta:0));
 const rhyme=banks[1];
 const rhymeIds=plan.rhymeFollowup.additions.map((row:{id:string})=>row.id);
 expect(rhymeIds).toEqual(["sv-rhyme-20261123-044","sv-rhyme-20261127-replacement-016","sv-rhyme-20261127-replacement-041"]);
 const priorRhyme=rhyme.filter(r=>!rhymeIds.includes(r[3]?.oralTaskId));
 expect(priorRhyme).toHaveLength(plan.stages[1].rawRows);
 for(const row of plan.rhymeFollowup.additions){
  const matches=rhyme.filter(r=>r[3]?.oralTaskId===row.id);
  expect(matches,row.id).toHaveLength(1);
  expect(matches[0].slice(0,3)).toEqual([row.spokenPrompt,row.answer,row.choices]);
 }
 const ending=banks[8];
 const addedIds=plan.additions.map((row:{id:string})=>row.id);
 const replacementIds=plan.replacementAdditions.map((row:{id:string})=>row.id);
 expect(replacementIds).toEqual(["sv-ending-20261127-replacement-154","sv-ending-20261127-replacement-164"]);
 const restIds=plan.restAdditions.map((row:{id:string})=>row.id);
 const previousIds=[...plan.expectedBaseEndingIds,...addedIds,...replacementIds];
 const restExpectedIds=[...previousIds,...restIds];
 const followupIds=plan.followupAdditions.map((row:{id:string})=>row.id);
 const expectedIds=[...restExpectedIds,...followupIds];
 expect(new Set(restExpectedIds).size).toBe(121);
 expect(followupIds).toEqual(["sv-ending-20261122-199"]);
 expect(plan.expectedBaseEndingIds).toHaveLength(102);
 expect(addedIds).toEqual(['sv-ending-20261117-015','sv-ending-20261117-018','sv-ending-20261117-025']);
 expect(new Set(previousIds).size).toBe(107);
 expect(new Set(expectedIds).size).toBe(122);
 expect(restIds).toHaveLength(14);
 expect(replacementIds.every((id:string)=>!addedIds.includes(id))).toBe(true);
 expect(expectedIds).not.toContain('sv-ending-20261122-154');
 expect(expectedIds).not.toContain('sv-ending-20261122-164');
 expect(ending.slice(plan.legacyEndingRows).map(r=>r[3]?.oralTaskId).sort()).toEqual(expectedIds.sort());
 for(const row of [...plan.additions,...plan.replacementAdditions,...plan.restAdditions,...plan.followupAdditions]){
  const matches=ending.filter(r=>r[3]?.oralTaskId===row.id);
  expect(matches,row.id).toHaveLength(1);
  expect(matches[0].slice(0,3)).toEqual([row.spokenPrompt,row.answer,row.choices]);
 }
 const restEnding=ending.filter(r=>!followupIds.includes(r[3]?.oralTaskId));
 const previousEnding=restEnding.filter(r=>!restIds.includes(r[3]?.oralTaskId));
 const intermediateEnding=previousEnding.filter(r=>!replacementIds.includes(r[3]?.oralTaskId));
 const oldEnding=intermediateEnding.filter(r=>!addedIds.includes(r[3]?.oralTaskId));
 expect(oldEnding).toHaveLength(plan.expectedBaseMax);
 expect(intermediateEnding).toHaveLength(plan.expectedCandidateMax);
 expect(previousEnding).toHaveLength(plan.expectedReplacementMax);
 expect(restEnding).toHaveLength(plan.expectedRestMax);
 expect(ending).toHaveLength(plan.expectedFollowupMax);
 const reference=(source:typeof banks,max:number,block:number)=>{
  const rows:typeof ending=[];
  for(let offset=0;offset<max;offset+=block){
   for(const bank of source)for(let i=0;i<block;i++)rows.push(bank[(offset+i)%bank.length]);
  }
  return rows;
 };
 const baseBanks=banks.map((bank,i)=>i===8?oldEnding:bank);
 expect(Math.max(...baseBanks.map(b=>b.length))).toBe(plan.expectedBaseMax);
 const intermediateBanks=banks.map((bank,i)=>i===8?intermediateEnding:bank);
 expect(Math.max(...intermediateBanks.map(b=>b.length))).toBe(plan.expectedCandidateMax);
 const previousBanks=banks.map((bank,i)=>i===8?previousEnding:bank);
 expect(Math.max(...previousBanks.map(b=>b.length))).toBe(plan.expectedReplacementMax);
 const restBanks=banks.map((bank,i)=>i===8?restEnding:bank);
 expect(Math.max(...restBanks.map(b=>b.length))).toBe(plan.expectedRestMax);
 expect(Math.max(...banks.map(b=>b.length))).toBe(plan.expectedFollowupMax);
 const key=(r:typeof ending[number])=>JSON.stringify([r[0],r[1],[...r[2]].sort()]);
 const baseKeys=new Set(baseBanks.flatMap(b=>b.map(key)));
 const previousKeys=new Set(previousBanks.flatMap(b=>b.map(key)));
 const restKeys=new Set(restBanks.flatMap(b=>b.map(key)));
 const candidateKeys=new Set(banks.flatMap(b=>b.map(key)));
 const priorRhymeBanks=banks.map((bank,i)=>i===1?priorRhyme:bank);
 const priorRhymeKeys=new Set(priorRhymeBanks.flatMap(b=>b.map(key)));
 expect(Math.max(...priorRhymeBanks.map(b=>b.length))).toBe(plan.rhymeFollowup.expectedMax);
 expect([...priorRhymeKeys].every(k=>candidateKeys.has(k))).toBe(true);
 expect(candidateKeys.size-priorRhymeKeys.size).toBe(plan.rhymeFollowup.expectedUniqueIdDelta);
 const intermediateKeys=new Set(intermediateBanks.flatMap(b=>b.map(key)));
 expect([...baseKeys].every(k=>intermediateKeys.has(k))).toBe(true);
 expect(intermediateKeys.size-baseKeys.size).toBe(plan.expectedUniqueIdDelta);
 expect([...intermediateKeys].every(k=>previousKeys.has(k))).toBe(true);
 expect(previousKeys.size-intermediateKeys.size).toBe(plan.expectedReplacementUniqueIdDelta);
 expect([...previousKeys].every(k=>restKeys.has(k))).toBe(true);
 expect(restKeys.size-previousKeys.size).toBe(plan.expectedRestUniqueIdDelta);
 expect([...restKeys].every(k=>candidateKeys.has(k))).toBe(true);
 expect(candidateKeys.size-restKeys.size).toBe(plan.expectedFollowupUniqueIdDelta);
 for(const [mode,block] of [['all',1],['course',3]] as const){
  const expected=reference(banks,plan.expectedFollowupMax,block);
  const beforeRhyme=reference(priorRhymeBanks,plan.rhymeFollowup.expectedMax,block);
  expect(expected.length-beforeRhyme.length).toBe(mode==='all'?plan.rhymeFollowup.expectedRawAllDelta:plan.rhymeFollowup.expectedRawCourseDelta);
  const restExpected=reference(restBanks,plan.expectedRestMax,block);
  const previous=reference(previousBanks,plan.expectedReplacementMax,block);
  const intermediate=reference(intermediateBanks,plan.expectedCandidateMax,block);
  const old=reference(baseBanks,plan.expectedBaseMax,block);
  expect(intermediate.length-old.length).toBe(plan.expectedRawAllDelta);
  expect(previous.length-intermediate.length).toBe(mode==='all'?plan.expectedReplacementRawAllDelta:plan.expectedReplacementRawCourseDelta);
  expect(restExpected.length-previous.length).toBe(mode==='all'?plan.expectedRestRawAllDelta:plan.expectedRestRawCourseDelta);
  expect(expected.length-restExpected.length).toBe(mode==='all'?plan.expectedFollowupRawAllDelta:plan.expectedFollowupRawCourseDelta);
  const actual=playableSoundRounds('sv',mode);
  const keys=actual.map(key),expectedKeys=expected.map(key);
  expect(actual).toHaveLength(expected.length);
  expect(new Set(keys)).toEqual(candidateKeys);
  expect(new Set(keys).size).toBe(candidateKeys.size);
  expect(digest(keys.join('\n'))).toBe(digest(expectedKeys.join('\n')));
  expect(actual).toEqual(expected);
 }
});

it('verifies actual memory answer/contrast mappings',()=>{
 const memory=playableSoundRounds('sv','memory');
 expect(memory).toHaveLength(5559);
 const targets=new Set(memory.map(r=>r[1]));
 for(const e of report.entries)expect(targets.has(e.after)).toBe(true);
 for(const r of memory){
  expect(r[3]!.sequence![r[3]!.position!]).toBe(r[1]);
  expect(r[2]).toHaveLength(3);expect(new Set(r[2]).size).toBe(3);expect(r[3]!.sequence!.every(w=>r[2].includes(w))).toBe(true);expect(r[2].filter(w=>!r[3]!.sequence!.includes(w))).toHaveLength(3-r[3]!.sequence!.length);
  for(const group of report.sampledContrastFamilies){
   expect(r[2].filter(n=>group.names.includes(n)).length).toBeLessThan(2);
  }
 }
});
