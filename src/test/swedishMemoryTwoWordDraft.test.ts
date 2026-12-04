import {describe,it,expect} from "vitest";
import {reviewedSwedishMemoryRounds,reviewedSwedishMemoryIds} from "../content/swedishMemoryReviewed";
import selection from "../content/soundPlay/sv-memory-reviewed-selection.json";
import {shortSoundPrompt} from "../content/soundPlayAdaptive";
import {questionForSoundRound} from "../content/soundPlayQuestionCopy";
import {playableSoundRounds} from "../content/playableSoundRounds";
import {createSoundPlayDeck,soundRoundIdentity} from "../content/soundRoundQueue";
import type {SoundPlayRound} from "../content/swedishSoundPlayWords";
const key=(seq:readonly string[])=>JSON.stringify([...seq].sort());
describe("Reviewed Swedish two/three-word memory",()=>{
 it("selects only the 250 reviewed source IDs, 100 two-word and 150 three-word",()=>{
  const rows=reviewedSwedishMemoryRounds();
  expect(rows).toHaveLength(250);
  expect(new Set(rows.map(r=>r[3]?.oralTaskId))).toEqual(new Set(reviewedSwedishMemoryIds));
  expect(rows.filter(r=>r[3]?.sequence?.length===2)).toHaveLength(100);
  expect(rows.filter(r=>r[3]?.sequence?.length===3)).toHaveLength(150);
  expect(new Set(rows.map(r=>key(r[3]!.sequence!))).size).toBe(250);
  expect(selection.excluded).toHaveLength(0);
  expect(selection.corrections).toHaveLength(4);
  const expected:Record<string,[string,string[],number]>={
   'sv-memory-20261118-044':['tårta',['tårta','choklad','glass'],0],
   'sv-memory-20261122-199':['kaka',['äpple','kaka','popcorn'],1],
   'sv-memory-20261122-200':['gran',['gran','svamp','solros'],0],
   'sv-memory-20261122-245':['tulpan',['kaktus','gran','tulpan'],2],
  };
  for(const [id,[answer,sequence,position]] of Object.entries(expected)){
   const row=rows.find(r=>r[3]?.oralTaskId===id)!;
   expect(row[1]).toBe(answer);
   expect(row[3]?.sequence).toEqual(sequence);
   expect(row[3]?.position).toBe(position);
   expect([...row[2]].sort()).toEqual([...sequence].sort());
  }
 });
 it("plays the original order, correct position and short question regardless of picture shuffle",()=>{
  for(const row of reviewedSwedishMemoryRounds()){
   const a=row[3]!,seq=a.sequence!,pos=a.position!;
   const stage=pos===0?"först":pos===seq.length-1?"sist":"i mitten";
   const shuffled:SoundPlayRound=[row[0],row[1],[...row[2]].reverse(),a];
   expect(shortSoundPrompt(shuffled,"sv")).toBe(seq.join(" … "));
   expect(questionForSoundRound("sv",row,"memory")).toBe("Vilket ord hörde du "+stage+"?");
   expect(seq[pos]).toBe(row[1]);
   const bad:SoundPlayRound=[row[0],row[1],row[2],{...a,position:((pos+1)%seq.length) as 0|1|2}];
   expect(shortSoundPrompt(bad,"sv")).toBeUndefined();
  }
 });
 it("rejects malformed or out-of-range sequences and leaves other locales unchanged",()=>{
  for(const seq of [["katt"],["katt","katt"],["katt","hund","bil","sol"]]){
   expect(shortSoundPrompt(["?", "katt",["katt","hund","bil"],{stage:"memory",sequence:seq,position:0}],"sv")).toBeUndefined();
  }
  expect(shortSoundPrompt(["?","katt",["katt","hund","bil"],{stage:"memory",sequence:["hund","katt"],position:2}],"sv")).toBeUndefined();
  expect(shortSoundPrompt(["?","cat",["cat","dog","car"],{stage:"memory",sequence:["dog","cat"],position:1}],"en")).toBeUndefined();
 });
 it("reaches the actual memory queue exactly once per ID, with no semantic overlap against the existing generator",()=>{
  const all=playableSoundRounds("sv","memory");
  const reviewed=new Set(reviewedSwedishMemoryIds);
  const added=all.filter(r=>reviewed.has(r[3]?.oralTaskId??""));
  const old=all.filter(r=>!reviewed.has(r[3]?.oralTaskId??""));
  expect(old).toHaveLength(5309);
  expect(added).toHaveLength(250);
  const existing=new Set(old.filter(r=>r[3]?.sequence).map(r=>key(r[3]!.sequence!)));
  expect(existing.size).toBe(3309);
  expect(added.every(r=>!existing.has(key(r[3]!.sequence!)))).toBe(true);
  const deck=createSoundPlayDeck(all,"memory",()=>0.437);
  expect(deck.filter(r=>reviewed.has(r[3]?.oralTaskId??""))).toHaveLength(250);
  expect(new Set(deck.map(soundRoundIdentity)).size).toBe(deck.length);
  for(const mode of ["all","course"] as const)expect(playableSoundRounds("sv",mode).some(r=>reviewed.has(r[3]?.oralTaskId??""))).toBe(false);
 });
});
