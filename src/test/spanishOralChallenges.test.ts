import {describe,expect,it} from "vitest";
import {spanishOddOnsetRounds,spanishRemovePartRounds,spanishChallengeSpokenPrompt,spanishChallengePicture,spanishChallengeSourceIntegrity} from "../content/spanishOralChallenges";
import {spanishModes} from "../content/spanishListeningPath";
import {playableSoundRounds} from "../content/playableSoundRounds";
import {createSoundPlayDeck,soundRoundStage} from "../content/soundRoundQueue";
describe("Spanish new oral challenges",()=>{
 it("validates 16 first-phoneme trios and 12 compound removals",()=>{
  expect(spanishChallengeSourceIntegrity()).toEqual({odd:16,removal:12});
  expect(new Set([...spanishOddOnsetRounds,...spanishRemovePartRounds].map(r=>r[3]?.oralTaskId)).size).toBe(28);
 });
 it("checks first-phoneme casa/conejo and unambiguous pictograms",()=>{
  expect(spanishOddOnsetRounds.some(r=>r[2][0]==="casa"&&r[2][1]==="conejo")).toBe(true);
  for(const r of [...spanishOddOnsetRounds,...spanishRemovePartRounds]){
   expect(r[2]).toHaveLength(3);
   expect(new Set(r[2].map(spanishChallengePicture)).size).toBe(3);
  }
 });
 it("speaks shuffled display order and transparent removed part",()=>{
  for(const r of spanishOddOnsetRounds){
   const choices=[r[2][2],r[2][0],r[2][1]];
   const spoken=spanishChallengeSpokenPrompt([r[0],r[1],choices,r[3]])!;
   expect(spoken.indexOf(choices[0])).toBeLessThan(spoken.indexOf(choices[1]));
  }
  for(const r of spanishRemovePartRounds){
   expect(r[3]?.compoundWord?.slice(r[3]?.removedPart?.length??0)).toBe(r[1]);
   expect(spanishChallengeSpokenPrompt(r)).toContain("¿Qué palabra queda?");
  }
 });
 it("routes separately, mixed and stepwise through real shared deck",()=>{
  expect(spanishModes.map(m=>m.value)).toContain("oddOnset");
  expect(spanishModes.map(m=>m.value)).toContain("removePart");
  expect(playableSoundRounds("es","oddOnset")).toEqual(spanishOddOnsetRounds);
  expect(playableSoundRounds("es","removePart")).toEqual(spanishRemovePartRounds);
  const mixed=createSoundPlayDeck(playableSoundRounds("es","all"),"all",()=>0.3);
  expect(mixed.filter(r=>soundRoundStage(r)==="oddOnset")).toHaveLength(16);
  expect(mixed.filter(r=>soundRoundStage(r)==="removePart")).toHaveLength(12);
  const stages=[...new Set(createSoundPlayDeck(playableSoundRounds("es","course"),"course",()=>0.3).map(soundRoundStage))];
  expect(stages.indexOf("oddOnset")).toBeGreaterThan(stages.indexOf("onset"));
  expect(stages.indexOf("removePart")).toBeGreaterThan(stages.indexOf("compounds"));
 });
});
