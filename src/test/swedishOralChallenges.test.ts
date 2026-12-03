import {reviewedSwedishOddOnsetIds} from "../content/swedishOddOnsetReviewed";
import {shortSoundPrompt} from "../content/soundPlayAdaptive";
import {describe,expect,it} from "vitest";
import {swedishOddOnsetRounds,swedishRemovePartRounds,swedishChallengeSourceIntegrity,swedishChallengeSpokenPrompt} from "../content/swedishOralChallenges";
import {playableSoundRounds} from "../content/playableSoundRounds";
import {createSoundPlayDeck,soundRoundStage} from "../content/soundRoundQueue";
import {swedishPracticeModes} from "../content/swedishListeningPath";
describe("svenska nya muntliga moment",()=>{
 it("has 113 distinct odd-sound trios and reads the shuffled words in displayed order",()=>{
  expect(swedishChallengeSourceIntegrity()).toEqual({odd:113,removal:18});
  expect(new Set(swedishOddOnsetRounds.map(r=>r[3]?.oralTaskId)).size).toBe(113);
  for(const r of swedishOddOnsetRounds){
   const choices=[r[2][2],r[2][0],r[2][1]];
   const text=swedishChallengeSpokenPrompt([r[0],r[1],choices,r[3]])!;
   expect(text).toContain("Vilket ord börjar annorlunda?");
   expect(text.toLocaleLowerCase("sv").indexOf(choices[0])).toBeLessThan(text.toLocaleLowerCase("sv").indexOf(choices[1]));
  }
 });
 it("has 18 explicit deletions and explanatory correct answers",()=>{
  expect(swedishRemovePartRounds).toHaveLength(18);
  for(const r of swedishRemovePartRounds){
   expect(r[3]?.compoundWord?.replace(r[3]?.removedPart??"","")).toBe(r[1]);
   expect(r[3]?.answerExplanation).toContain(r[1]);
   expect(swedishChallengeSpokenPrompt(r)).toContain("Ta bort");
  }
 });
 it("includes both modes in individual, mixed and staged training",()=>{
  expect(swedishPracticeModes.map(x=>x.value)).toContain("oddOnset");
  expect(swedishPracticeModes.map(x=>x.value)).toContain("removePart");
  expect(playableSoundRounds("sv","oddOnset")).toEqual(swedishOddOnsetRounds);
  expect(playableSoundRounds("sv","removePart")).toEqual(swedishRemovePartRounds);
  const mixed=createSoundPlayDeck(playableSoundRounds("sv","all"),"all",()=>0.4);
  expect(mixed.filter(r=>soundRoundStage(r)==="oddOnset")).toHaveLength(113);
  expect(mixed.filter(r=>soundRoundStage(r)==="removePart")).toHaveLength(18);
  const course=createSoundPlayDeck(playableSoundRounds("sv","course"),"course",()=>0.4);
  const order=[...new Set(course.map(soundRoundStage))];
  expect(order.indexOf("oddOnset")).toBeGreaterThan(order.indexOf("onset"));
  expect(order.indexOf("removePart")).toBeGreaterThan(order.indexOf("compounds"));
 });
});

it("preserves sixteen original rounds and imports all 97 existing source IDs exactly once through each actual queue",()=>{
 const ids=(rounds:typeof swedishOddOnsetRounds)=>rounds.filter(r=>soundRoundStage(r)==="oddOnset").map(r=>r[3]?.oralTaskId);
 const selected=new Set(reviewedSwedishOddOnsetIds);
 expect(selected.size).toBe(97);
 const allIds=ids(swedishOddOnsetRounds);
 expect(allIds.filter(id=>!selected.has(id!))).toEqual(Array.from({length:16},(_,i)=>"sv-odd-onset-"+String(i+1).padStart(3,"0")));
 const pairs=swedishOddOnsetRounds.map(r=>JSON.stringify(r[2].filter(w=>w!==r[1]).sort()));
 expect(new Set(pairs).size).toBe(113);
 for(const mode of ["oddOnset","all","course"] as const){
  const deck=createSoundPlayDeck(playableSoundRounds("sv",mode),mode,()=>0.437);
  expect(new Set(ids(deck))).toEqual(new Set(allIds));
  expect(ids(deck)).toHaveLength(113);
  for(const round of deck.filter(r=>selected.has(r[3]?.oralTaskId??""))){
   expect(shortSoundPrompt(round,"sv")).toBe(round[2].join(" … "));
   expect(round[3]?.answerExplanation?.toLocaleLowerCase("sv")).toContain(round[1].toLocaleLowerCase("sv"));
  }
 }
 expect(ids(playableSoundRounds("en","oddOnset")).some(id=>selected.has(id!))).toBe(false);
});
