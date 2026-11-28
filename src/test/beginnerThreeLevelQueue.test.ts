import {describe,it,expect} from "vitest";
import {assertCandidate,beginnerVisibleKeys,countUniqueBeginnerTargets,firstLetterRevealed,makeBeginnerLevelBanks,type Candidate} from "../content/beginnerThreeLevelPolicy";
import {beginnerAdvance,beginnerCurrent,beginnerPreFilled,newBeginnerSession} from "../content/beginnerSession";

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
