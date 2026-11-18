import {describe,expect,it} from "vitest";
import {swedishOddOnsetSecond50} from "../content/swedishOddOnsetSecond50";
import {swedishOddOnsetRounds,swedishRemovePartRounds,swedishChallengeSourceIntegrity,swedishChallengeSpokenPrompt} from "../content/swedishOralChallenges";
import {playableSoundRounds} from "../content/playableSoundRounds";
import {createSoundPlayDeck,soundRoundStage} from "../content/soundRoundQueue";
import {swedishPracticeModes} from "../content/swedishListeningPath";
describe("svenska nya muntliga moment",()=>{
 it("has 100 independent odd-sound trios and reads the shuffled words in displayed order",()=>{
  expect(swedishChallengeSourceIntegrity()).toEqual({odd:100,removal:55});
  expect(new Set(swedishOddOnsetRounds.map(r=>r[3]?.oralTaskId)).size).toBe(100);
  for(const r of swedishOddOnsetRounds){
   const choices=[r[2][2],r[2][0],r[2][1]];
   const text=swedishChallengeSpokenPrompt([r[0],r[1],choices,r[3]])!;
   expect(text).toContain("Vilket ord börjar annorlunda?");
   expect(text.toLocaleLowerCase("sv").indexOf(choices[0])).toBeLessThan(text.toLocaleLowerCase("sv").indexOf(choices[1]));
  }
 });
 it("has 50 independent compounds and 5 reverse-direction variations",()=>{
  expect(swedishRemovePartRounds).toHaveLength(55);
  expect(new Set(swedishRemovePartRounds.map(r=>r[3]?.compoundWord)).size).toBe(50);
  expect(new Set(swedishRemovePartRounds.map(r=>[r[3]?.compoundWord,r[3]?.removedPart,r[1]].join("|"))).size).toBe(55);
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
  expect(mixed.filter(r=>soundRoundStage(r)==="oddOnset")).toHaveLength(100);
  expect(mixed.filter(r=>soundRoundStage(r)==="removePart")).toHaveLength(55);
  const course=createSoundPlayDeck(playableSoundRounds("sv","course"),"course",()=>0.4);
  const order=[...new Set(course.map(soundRoundStage))];
  expect(order.indexOf("oddOnset")).toBeGreaterThan(order.indexOf("onset"));
  expect(order.indexOf("removePart")).toBeGreaterThan(order.indexOf("compounds"));
 });
});

// Second authored milestone is not a permutation of the first.
describe("sv 100 distinct onset-picture trios",()=>{
 it("has 50 fresh, different picture sets and oral first-sound classes",()=>{
  expect(swedishOddOnsetSecond50).toHaveLength(50);
  const newKeys=new Set(swedishOddOnsetSecond50.map(r=>r.slice(0,3).join("|")));
  expect(newKeys.size).toBe(50);
  expect(new Set(swedishOddOnsetRounds.map(r=>r[2].join("|"))).size).toBe(100);
  for(const [a,b,odd,sameSound,oddSound] of swedishOddOnsetSecond50){
   expect(sameSound).not.toBe(oddSound);
   expect(new Set([a,b,odd]).size).toBe(3);
  }
 });
});
