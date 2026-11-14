import {describe,it,expect} from "vitest";
import {koreanOddOnsetRounds,koreanRemovePartRounds,koreanChallengePicture,koreanChallengeSpokenPrompt,koreanChallengeSourceIntegrity} from "../content/koreanOralChallenges";
import {koreanModes} from "../content/localSoundPlay";
import {playableSoundRounds} from "../content/playableSoundRounds";
import {createSoundPlayDeck,soundRoundStage} from "../content/soundRoundQueue";
describe("Korean oral first consonant and compound removal",()=>{
 it("checks authored answers and unique IDs",()=>{
  expect(koreanChallengeSourceIntegrity()).toEqual({odd:24,removal:23});
  expect(new Set([...koreanOddOnsetRounds,...koreanRemovePartRounds].map(r=>r[3]?.oralTaskId)).size).toBe(47);
 });
 it("shows three distinct pictured answers",()=>{
  for(const r of [...koreanOddOnsetRounds,...koreanRemovePartRounds]){
   expect(r[2]).toHaveLength(3);
   expect(r[2]).toContain(r[1]);
   expect(new Set(r[2].map(koreanChallengePicture)).size).toBe(3);
  }
 });
 it("speaks exactly the displayed random picture order",()=>{
  for(const r of koreanOddOnsetRounds){
   const order=[r[2][2],r[2][0],r[2][1]];
   const prompt=koreanChallengeSpokenPrompt([r[0],r[1],order,r[3]])!;
   const positions=order.map(w=>prompt.indexOf(w));
   expect(positions[0]).toBeGreaterThanOrEqual(0);
   expect(positions[0]).toBeLessThan(positions[1]);
   expect(positions[1]).toBeLessThan(positions[2]);
  }
 });
 it("removes the exact spoken prefix of natural compounds",()=>{
  for(const r of koreanRemovePartRounds){
   expect(r[3]!.compoundWord).toBe(r[3]!.removedPart!+r[1]);
   expect(koreanChallengeSpokenPrompt(r)).toContain("빼면");
  }
 });
 it("routes both modes and mixed/course while keeping memory separate",()=>{
  expect(koreanModes.map(x=>x.value)).toEqual(expect.arrayContaining(["oddOnset","removePart"]));
  expect(playableSoundRounds("ko","oddOnset")).toEqual(koreanOddOnsetRounds);
  expect(playableSoundRounds("ko","removePart")).toEqual(koreanRemovePartRounds);
  const mixed=createSoundPlayDeck(playableSoundRounds("ko","all"),"all",()=>0.4);
  expect(mixed.filter(r=>soundRoundStage(r)==="oddOnset")).toHaveLength(24);
  expect(mixed.filter(r=>soundRoundStage(r)==="removePart")).toHaveLength(23);
  const stages=createSoundPlayDeck(playableSoundRounds("ko","course"),"course",()=>0.4).map(soundRoundStage);
  expect(stages.indexOf("removePart")).toBeGreaterThan(stages.indexOf("compounds"));
  expect(stages.indexOf("oddOnset")).toBeGreaterThan(stages.indexOf("onset"));
  expect(stages.indexOf("memory")).toBe(-1);
 });
});
