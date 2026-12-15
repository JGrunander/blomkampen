import {describe,it,expect} from "vitest";
import {assertCandidate,beginnerPrefilledIndex,beginnerRevealedPositions,beginnerRoundLetters,beginnerVisibleKeys,countUniqueBeginnerTargets,firstLetterRevealed,makeBeginnerLevelBanks,type Candidate} from "../content/beginnerThreeLevelPolicy";
import {activeBeginnerLevels,beginnerAdvance,beginnerCurrent,newBeginnerSession} from "../content/beginnerSession";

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
  expect(()=>assertCandidate({word:"SSS",clue:"Repeated letters",incorrectKeys:["K","X"]})).not.toThrow();
  expect(()=>makeBeginnerLevelBanks([],[],[])).toThrow();
 });
 it("prefills first on easy, last on medium, and none on hard",()=>{
  const banks=mockBanks(true);
  let state=newBeginnerSession(banks,()=>0.2);
  expect(beginnerPrefilledIndex(state.level)).toBe(0);
  expect(firstLetterRevealed(beginnerCurrent(state,banks)).size).toBe(1);
  expect(beginnerVisibleKeys(beginnerCurrent(state,banks)).size).toBe(5);
  state=beginnerAdvance(state,banks,"medium",()=>0.2);
  expect(beginnerPrefilledIndex(state.level)).toBe(2);
  state=beginnerAdvance(state,banks,"hard",()=>0.2);
  expect(beginnerPrefilledIndex(state.level)).toBeUndefined();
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
  const banks=reviewedEnglishBeginnerBanks;
  expect(activeBeginnerLevels(banks)).toEqual(["easy","medium"]);
  let state=newBeginnerSession(banks,()=>0.17);
  const seen=new Set<string>();
  for(let n=0;n<150;n++){
   const word=beginnerCurrent(state,banks).word;
   expect(seen.has(word)).toBe(false);
   seen.add(word);
   expect(beginnerPrefilledIndex(state.level)).toBe(0);
   const next=beginnerAdvance(state,banks,"easy",()=>0.17);
   expect(beginnerCurrent(next,banks).word).not.toBe(word);
   state=next;
   if((n+1)%50===0){expect(seen.size).toBe(50);seen.clear();}
  }
  const mediumState=beginnerAdvance(state,banks,"medium",()=>0.17);
  expect(beginnerPrefilledIndex(mediumState.level)).toBe(2);
  expect(banks.medium).toHaveLength(50);
  expect(new Set(banks.medium.map(row=>row.word)).size).toBe(50);
  expect(banks.medium.every(row=>row.spokenAnswer===row.word.toLowerCase())).toBe(true);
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
   expect(beginnerPrefilledIndex(state.level)).toBe(2);
   const mediumBag=state.bags.medium;
   state=beginnerAdvance(state,banks,"easy",()=>0.19);
   expect(state.bags.medium).toBe(mediumBag);
   expect(beginnerPrefilledIndex(state.level)).toBe(0);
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

it("draws two Swedish distractors without replacement and preserves repeated answer letters", () => {
  const tiles = beginnerRoundLetters("SÅS", "ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ", () => 0.999);
  expect(tiles).toEqual(["S", "Å", "S", "Ö", "Ä"]);
  expect([...beginnerRevealedPositions("SÅS", [], beginnerPrefilledIndex("medium"))]).toEqual([2]);
  expect([...beginnerRevealedPositions("SÅS", ["S"], beginnerPrefilledIndex("medium"))]).toEqual([2, 0]);
  expect([...beginnerRevealedPositions("SÅS", ["S"], beginnerPrefilledIndex("hard"))]).toEqual([0]);
  expect([...beginnerRevealedPositions("SÅS", ["S", "S", "Å"])]).toEqual([0, 2, 1]);
});

it("draws two English distractors from A–Z without replacing answer occurrences", () => {
  const tiles = beginnerRoundLetters("WEB", "ABCDEFGHIJKLMNOPQRSTUVWXYZ", () => 0.999);
  expect(tiles).toEqual(["W", "E", "B", "Z", "Y"]);
  expect(beginnerRoundLetters("EEL", "ABCDEFGHIJKLMNOPQRSTUVWXYZ", () => 0)).toEqual(["E", "E", "L", "A", "B"]);
});
