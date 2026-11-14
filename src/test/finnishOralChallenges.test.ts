import {describe,expect,it} from "vitest";
import {finnishOddOnsetRounds,finnishRemovePartRounds,finnishChallengeSpokenPrompt,finnishChallengeSourceIntegrity} from "../content/finnishOralChallenges";
import {finnishModes} from "../content/finnishListeningPath";
import {playableSoundRounds} from "../content/playableSoundRounds";
import {createSoundPlayDeck,soundRoundStage} from "../content/soundRoundQueue";
describe("Finnish oral challenges",()=>{
 it("validates thirty unique phoneme trios and compound deletions",()=>{
  expect(finnishChallengeSourceIntegrity()).toEqual({odd:16,removal:14});
  expect(new Set([...finnishOddOnsetRounds,...finnishRemovePartRounds].map(r=>r[3]?.oralTaskId)).size).toBe(30);
  for(const r of finnishOddOnsetRounds){
   const order=[r[2][2],r[2][0],r[2][1]];
   const text=finnishChallengeSpokenPrompt([r[0],r[1],order,r[3]])!.toLocaleLowerCase("fi-FI");
   expect(text.indexOf(order[0])).toBeLessThan(text.indexOf(order[1]));
  }
 });
 it("explains each removed word part without inventing alternative answers",()=>{
  for(const r of finnishRemovePartRounds){
   expect(r[3]?.compoundWord?.replace(r[3]?.removedPart??"","")).toBe(r[1]);
   expect(r[3]?.answerExplanation).toContain(r[1]);
   expect(finnishChallengeSpokenPrompt(r)).toContain("Mikä sana jää jäljelle?");
  }
 });
 it("includes both challenges in individual, mixed and staged modes",()=>{
  expect(finnishModes.map(x=>x.value)).toContain("oddOnset");
  expect(finnishModes.map(x=>x.value)).toContain("removePart");
  expect(playableSoundRounds("fi","oddOnset")).toEqual(finnishOddOnsetRounds);
  expect(playableSoundRounds("fi","removePart")).toEqual(finnishRemovePartRounds);
  const mixed=createSoundPlayDeck(playableSoundRounds("fi","all"),"all",()=>0.4);
  expect(mixed.filter(r=>soundRoundStage(r)==="oddOnset")).toHaveLength(16);
  expect(mixed.filter(r=>soundRoundStage(r)==="removePart")).toHaveLength(14);
  const course=createSoundPlayDeck(playableSoundRounds("fi","course"),"course",()=>0.4);
  const stages=[...new Set(course.map(soundRoundStage))];
  expect(stages.indexOf("oddOnset")).toBeGreaterThan(stages.indexOf("onset"));
  expect(stages.indexOf("removePart")).toBeGreaterThan(stages.indexOf("compounds"));
 });
});
