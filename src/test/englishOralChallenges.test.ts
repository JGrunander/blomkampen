import {describe,expect,it} from "vitest";
import {englishOddOnsetRounds,englishRemovePartRounds,englishChallengeSpokenPrompt,englishChallengeSourceIntegrity} from "../content/englishOralChallenges";
import {playableSoundRounds} from "../content/playableSoundRounds";
import {createSoundPlayDeck,soundRoundStage} from "../content/soundRoundQueue";
import {englishModes} from "../content/englishSoundPlay";
describe("English oral challenges",()=>{
 it("contains 16 unique phoneme contrast trios spoken in picture order",()=>{
  expect(englishChallengeSourceIntegrity()).toEqual({odd:16,removal:18});
  expect(new Set(englishOddOnsetRounds.map(r=>r[3]?.oralTaskId)).size).toBe(16);
  for(const r of englishOddOnsetRounds){
   const order=[r[2][2],r[2][0],r[2][1]];
   const spoken=englishChallengeSpokenPrompt([r[0],r[1],order,r[3]])!.toLowerCase();
   expect(spoken.indexOf(order[0])).toBeLessThan(spoken.indexOf(order[1]));
   expect(spoken).toContain("which word begins with a different sound?");
  }
 });
 it("contains 18 exact part deletions and explanations",()=>{
  expect(englishRemovePartRounds).toHaveLength(18);
  for(const r of englishRemovePartRounds){
   expect(r[3]?.compoundWord?.replace(r[3]?.removedPart??"","")).toBe(r[1]);
   expect(r[3]?.answerExplanation).toContain(r[1]);
   expect(englishChallengeSpokenPrompt(r)).toContain("Take away");
  }
 });
 it("makes both modes selectable, mixed and ordered after simpler modes",()=>{
  expect(englishModes.map(x=>x.value)).toContain("oddOnset");
  expect(englishModes.map(x=>x.value)).toContain("removePart");
  expect(playableSoundRounds("en","oddOnset").slice(0,16)).toEqual(englishOddOnsetRounds);
  expect(playableSoundRounds("en","removePart").slice(0,18)).toEqual(englishRemovePartRounds);
  const mixed=createSoundPlayDeck(playableSoundRounds("en","all"),"all",()=>0.4);
  expect(mixed.filter(r=>soundRoundStage(r)==="oddOnset")).toHaveLength(playableSoundRounds("en","oddOnset").length);
  expect(mixed.filter(r=>soundRoundStage(r)==="removePart")).toHaveLength(playableSoundRounds("en","removePart").length);
  const course=createSoundPlayDeck(playableSoundRounds("en","course"),"course",()=>0.4);
  const stages=[...new Set(course.map(soundRoundStage))];
  expect(stages.indexOf("oddOnset")).toBeGreaterThan(stages.indexOf("onset"));
  expect(stages.indexOf("removePart")).toBeGreaterThan(stages.indexOf("compounds"));
 });
});
