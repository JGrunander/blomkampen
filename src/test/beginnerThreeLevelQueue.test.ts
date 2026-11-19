import {describe,it,expect} from "vitest";
import {assertCandidate,beginnerVisibleKeys,countUniqueBeginnerTargets,firstLetterRevealed,makeBeginnerLevelBanks,type Candidate} from "../content/beginnerThreeLevelPolicy";
import {beginnerAdvance,beginnerCurrent,beginnerPreFilled,newBeginnerSession} from "../content/beginnerSession";

const alphabet="ABCDEFGHJKLMNPQRSTUVXYZ";
const generate=(offset:number):Candidate[]=>Array.from({length:50},(_,i)=>{
 const a=alphabet[(i+offset)%alphabet.length];
 const b=alphabet[(i*3+offset+1)%alphabet.length];
 const c=alphabet[(i*7+offset+2)%alphabet.length];
 const unique=[...new Set([a,b,c])];
 for(const letter of alphabet)if(unique.length<3&&!unique.includes(letter))unique.push(letter);
 const word=unique.slice(0,3).join("");
 const wrong=alphabet.split("").filter(letter=>!word.includes(letter)).slice(0,2) as [string,string];
 return {word,clue:"Child-friendly authored clue "+i,incorrectKeys:wrong};
});
function mockBanks(reuseAcrossLevels=false) {
 const easy=generate(0),medium=reuseAcrossLevels?easy:generate(3),hard=reuseAcrossLevels?easy:generate(7);
 // Synthetic bank may produce words repeated within one level; make each exact set 50 unique
 const normalize=(rows:Candidate[])=>rows.map((row,i)=>{
  const first=alphabet[Math.floor(i/alphabet.length)];
  const second=alphabet[i%alphabet.length];
  const third=alphabet[(i+9)%alphabet.length];
  const word=[first,second,third].every((letter,index,arr)=>arr.indexOf(letter)===index) ? first+second+third : "Z"+second+third;
  const wrong=alphabet.split("").filter(letter=>!word.includes(letter)).slice(0,2) as [string,string];
  return {...row,word,incorrectKeys:wrong};
 });
 const e=normalize(easy);
 const m=reuseAcrossLevels?e:normalize(medium).map((row,i)=>({...row,word:"X"+alphabet[i%alphabet.length]+alphabet[(i+8)%alphabet.length]}));
 const h=reuseAcrossLevels?e:normalize(hard).map((row,i)=>({...row,word:"Y"+alphabet[i%alphabet.length]+alphabet[(i+9)%alphabet.length]}));
 const ensureWrong=(rows:Candidate[])=>rows.map(row=>({...row,incorrectKeys:alphabet.split("").filter(ch=>!row.word.includes(ch)).slice(0,2) as [string,string]}));
 return makeBeginnerLevelBanks(ensureWrong(e),ensureWrong(m),ensureWrong(h));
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
