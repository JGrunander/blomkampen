import {describe,it,expect} from "vitest";
import {assertCandidate,beginnerVisibleKeys,countUniqueBeginnerTargets,firstLetterRevealed,makeBeginnerLevelBanks,type Candidate} from "../content/beginnerThreeLevelPolicy";
import {activeBeginnerLevels,beginnerAdvance,beginnerCurrent,beginnerPreFilled,newBeginnerSession} from "../content/beginnerSession";

const alphabet="ABCDEFGHJKLMNPQRSTUV";
function source(prefix:string):Candidate[] {
 return Array.from({length:50},(_,i)=>{
  const first=alphabet[i%alphabet.length];
  const second=alphabet[(i%alphabet.length+1+Math.floor(i/alphabet.length)*5)%alphabet.length];
  const word=prefix+first+second;
  const incorrectKeys=["X","Y","Z","Å","Ö"].filter(letter=>!word.includes(letter)).slice(0,2) as [string,string];
  return {word,clue:"Test clue "+i,incorrectKeys};
 });
}
function mockBanks(reuseAcrossLevels=false) {
 const easy=source("X");
 const medium=reuseAcrossLevels?easy:source("Y");
 const hard=reuseAcrossLevels?easy:source("Z");
 return makeBeginnerLevelBanks(easy,medium,hard);
}
describe("Beginner three-level queue",()=>{
 it("requires exactly 50 unique targets per level with two distinct non-answer keys",()=>{
  expect(()=>assertCandidate({word:"SOL",clue:"The sun",incorrectKeys:["S","X"]})).toThrow();
  expect(()=>assertCandidate({word:"SOL",clue:"The sun",incorrectKeys:["K","K"]})).toThrow();
  expect(()=>assertCandidate({word:"SSS",clue:"The sun",incorrectKeys:["K","X"]})).toThrow();
  expect(()=>makeBeginnerLevelBanks([],[],[])).toThrow();
 });
 it("prefills only the first unit of easy; other levels start empty",()=>{
  const banks=mockBanks(true);
  let state=newBeginnerSession(banks,()=>0.2);
  expect(beginnerPreFilled(state,banks).size).toBe(1);
  expect(firstLetterRevealed(beginnerCurrent(state,banks)).size).toBe(1);
  expect(beginnerVisibleKeys(beginnerCurrent(state,banks)).size).toBe(5);
  state=beginnerAdvance(state,banks,"medium",()=>0.2);
  expect(beginnerPreFilled(state,banks).size).toBe(0);
  state=beginnerAdvance(state,banks,"hard",()=>0.2);
  expect(beginnerPreFilled(state,banks).size).toBe(0);
 });
 it("does not repeat the previous target even when switching level",()=>{
  const banks=mockBanks(true);
  let state=newBeginnerSession(banks,()=>0.141);
  for(let n=0;n<1800;n++){
   const last=beginnerCurrent(state,banks).word;
   const level=(["easy","medium","hard"] as const)[n%3];
   state=beginnerAdvance(state,banks,level,()=>0.141);
   expect(beginnerCurrent(state,banks).word).not.toEqual(last);
  }
 });
 it("defers rather than drops the final overlapping word after a level change",()=>{
  const banks=mockBanks(true);
  const initial=newBeginnerSession(banks,()=>0.17);
  const word=banks.easy[0].word;
  const overlap=banks.medium.findIndex(row=>row.word===word);
  const order=[...banks.medium.keys()].filter(index=>index!==overlap).concat(overlap);
  const forced={...initial,level:"easy" as const,current:0,
    bags:{...initial.bags,medium:{order,next:49}}};
  const next=beginnerAdvance(forced,banks,"medium",()=>0.17);
  expect(beginnerCurrent(next,banks).word).not.toBe(word);
  expect(next.bags.medium.deferred).toEqual([overlap]);
  const after=beginnerAdvance(next,banks,"medium",()=>0.17);
  expect(beginnerCurrent(after,banks).word).toBe(word);
  expect(after.bags.medium.deferred).toEqual([]);
 });
 it("does not lose an occurrence in the next full bag when a level boundary defers a target",()=>{
  const banks=mockBanks(true);
  const initial=newBeginnerSession(banks,()=>0.17);
  const word=banks.easy[0].word;
  const overlap=banks.medium.findIndex(row=>row.word===word);
  const order=[...banks.medium.keys()].filter(index=>index!==overlap).concat(overlap);
  const forced={...initial,level:"easy" as const,current:0,
    bags:{...initial.bags,medium:{order,next:49}}};
  let state=beginnerAdvance(forced,banks,"medium",()=>0.17);
  expect(beginnerCurrent(state,banks).word).not.toBe(word);
  expect(state.bags.medium.deferred).toEqual([overlap]);
  expect(state.bags.medium.order).toHaveLength(50);
  expect(new Set(state.bags.medium.order).size).toBe(50);
  const seen=new Set([beginnerCurrent(state,banks).word]);
  const after=beginnerAdvance(state,banks,"medium",()=>0.17);
  expect(beginnerCurrent(after,banks).word).toBe(word);
  expect(after.bags.medium.deferred).toEqual([]);
  expect(after.bags.medium.next).toBe(state.bags.medium.next);
  state=after;
  for(let n=1;n<50;n++){
   const prior=beginnerCurrent(state,banks).word;
   state=beginnerAdvance(state,banks,"medium",()=>0.17);
   const target=beginnerCurrent(state,banks).word;
   expect(target).not.toBe(prior);
   expect(seen.has(target)).toBe(false);
   seen.add(target);
   expect(state.bags.medium.next).toBe(n+1);
   expect(state.bags.easy).toBe(forced.bags.easy);
   expect(state.bags.hard).toBe(forced.bags.hard);
  }
  expect(seen.size).toBe(50);
  expect(seen.has(word)).toBe(true);
 });
 it("each bag consumes targets without replacement during an uninterrupted cycle",()=>{
  const banks=mockBanks(true);
  let state=newBeginnerSession(banks,()=>0.17);
  const seen=new Set<string>([beginnerCurrent(state,banks).word]);
  for(let n=0;n<49;n++){
   state=beginnerAdvance(state,banks,"easy",()=>0.17);
   expect(seen.has(beginnerCurrent(state,banks).word)).toBe(false);
   seen.add(beginnerCurrent(state,banks).word);
  }
  expect(seen.size).toBe(50);
 });
});

import { reviewedEnglishBeginnerBanks } from "../content/beginnerEnglishReviewed";
describe("Partial reviewed beginner registration",()=>{
 it("uses the actual English Easy bank without exposing empty later levels",()=>{
  const banks={...reviewedEnglishBeginnerBanks,medium:[]};
  expect(activeBeginnerLevels(banks)).toEqual(["easy"]);
  let state=newBeginnerSession(banks,()=>0.17);
  const seen=new Set<string>();
  for(let n=0;n<150;n++){
   const word=beginnerCurrent(state,banks).word;
   expect(seen.has(word)).toBe(false);
   seen.add(word);
   expect(beginnerPreFilled(state,banks).size).toBe(1);
   const next=beginnerAdvance(state,banks,"easy",()=>0.17);
   expect(beginnerCurrent(next,banks).word).not.toBe(word);
   state=next;
   if((n+1)%50===0){expect(seen.size).toBe(50);seen.clear();}
  }
  expect(()=>beginnerAdvance(state,banks,"medium")).toThrow(/Inactive beginner level/);
  expect(()=>beginnerAdvance(state,banks,"hard")).toThrow(/Inactive beginner level/);
 });
 it("enables complete Medium independently of unapproved Hard and preserves the Easy queue",()=>{
  const full=mockBanks(true);
  const banks={...full,hard:[]};
  expect(activeBeginnerLevels(banks)).toEqual(["easy","medium"]);
  let state=newBeginnerSession(banks,()=>0.19);
  for(let n=0;n<150;n++){
   const easyBag=state.bags.easy;
   const previous=beginnerCurrent(state,banks).word;
   state=beginnerAdvance(state,banks,"medium",()=>0.19);
   expect(state.bags.easy).toBe(easyBag);
   expect(beginnerCurrent(state,banks).word).not.toBe(previous);
   expect(beginnerPreFilled(state,banks).size).toBe(0);
   const mediumBag=state.bags.medium;
   state=beginnerAdvance(state,banks,"easy",()=>0.19);
   expect(state.bags.medium).toBe(mediumBag);
   expect(beginnerPreFilled(state,banks).size).toBe(1);
  }
  expect(()=>beginnerAdvance(state,banks,"hard")).toThrow(/Inactive beginner level/);
 });
 it("rejects incomplete active banks, repeated words, wrong level support and invalid keys",()=>{
  const full=mockBanks(true);
  expect(()=>newBeginnerSession({...full,easy:[]})).toThrow();
  expect(()=>newBeginnerSession({...full,medium:full.medium.slice(1)})).toThrow();
  expect(()=>newBeginnerSession({...full,medium:[full.medium[0],...full.medium.slice(0,49)]})).toThrow();
  expect(()=>newBeginnerSession({...full,medium:full.easy})).toThrow();
  expect(()=>newBeginnerSession({...full,medium:[{...full.medium[0],incorrectKeys:["X","X"]},...full.medium.slice(1)]})).toThrow();
 });
});

import { reviewedEnglishMediumIds, reviewedEnglishMediumWords } from "../content/beginnerEnglishReviewed";
import mediumManifest from "../content/beginnerEnglishMediumReviewed.json";
describe("Reviewed English Medium candidate",()=>{
 it("uses the independent 50-ID manifest, no generated distractors or Hard fallback",()=>{
  const banks=reviewedEnglishBeginnerBanks;
  expect(activeBeginnerLevels(banks)).toEqual(["easy","medium"]);
  expect(banks.medium).toBe(reviewedEnglishMediumWords);
  expect(reviewedEnglishMediumIds).toEqual(mediumManifest.rows.map(row=>row.id));
  expect(new Set(reviewedEnglishMediumIds).size).toBe(50);
  expect(new Set(banks.medium.map(row=>row.word)).size).toBe(50);
  expect(banks.hard).toEqual([]);
  for(const [i,row] of banks.medium.entries()){
   const source=mediumManifest.rows[i];
   expect(row.level).toBe("medium");
   expect(firstLetterRevealed(row).size).toBe(0);
   expect([...beginnerVisibleKeys(row)].sort()).toEqual([...source.word,...source.incorrectKeys].sort());
   expect(row.spokenAnswer).toBe(row.word.toLowerCase());
   expect(row.clue.toUpperCase()).not.toContain(row.word);
  }
 });
 it("runs three real Medium cycles and retains both bags across level switches",()=>{
  const banks=reviewedEnglishBeginnerBanks;
  let state=newBeginnerSession(banks,()=>0.17);
  let seen=new Set<string>();
  for(let n=0;n<150;n++){
   const easyBag=state.bags.easy;
   const previous=beginnerCurrent(state,banks).word;
   state=beginnerAdvance(state,banks,"medium",()=>0.17);
   const target=beginnerCurrent(state,banks).word;
   expect(target).not.toBe(previous);
   expect(seen.has(target)).toBe(false);
   seen.add(target);
   expect(state.bags.easy).toBe(easyBag);
   expect(beginnerPreFilled(state,banks).size).toBe(0);
   const mediumBag=state.bags.medium;
   state=beginnerAdvance(state,banks,"easy",()=>0.17);
   expect(state.bags.medium).toBe(mediumBag);
   expect(beginnerPreFilled(state,banks).size).toBe(1);
   if((n+1)%50===0){expect(seen.size).toBe(50);seen=new Set();}
  }
  expect(()=>beginnerAdvance(state,banks,"hard")).toThrow(/Inactive beginner level/);
 });
});
