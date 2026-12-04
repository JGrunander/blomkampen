import {describe,it,expect} from "vitest";
import {serbianOddOnsetRounds,serbianRemovePartRounds,serbianChallengePicture,serbianChallengeSpokenPrompt,serbianChallengeSourceIntegrity} from "../content/serbianOralChallenges";
import {serbianModes} from "../content/serbianListeningPath";
import {playableSoundRounds} from "../content/playableSoundRounds";
import {createSoundPlayDeck,soundRoundStage} from "../content/soundRoundQueue";
describe("Serbian Cyrillic oral challenges",()=>{
 it("validates 26 distinct three-picture onset tasks and 12 part deletions",()=>{
  expect(serbianChallengeSourceIntegrity()).toEqual({odd:26,removal:12});
  expect(new Set([...serbianOddOnsetRounds,...serbianRemovePartRounds].map(r=>r[3]?.oralTaskId)).size).toBe(38);
 });
 it("uses Cyrillic phoneme source and unambiguous pictured outcomes",()=>{
  expect(serbianOddOnsetRounds.find(r=>r[2][0]==="мачка"&&r[2][1]==="мајмун")?.[1]).toBe("риба");
  expect(serbianOddOnsetRounds.find(r=>r[2][0]==="џак"&&r[2][1]==="џем")?.[1]).toBe("мајмун");
  for(const r of [...serbianOddOnsetRounds,...serbianRemovePartRounds])expect(new Set(r[2].map(serbianChallengePicture)).size).toBe(3);
 });
 it("reads the actual three pictures in randomized displayed order",()=>{
  for(const round of serbianOddOnsetRounds){
   const order=[round[2][2],round[2][0],round[2][1]];
   const prompt=serbianChallengeSpokenPrompt([round[0],round[1],order,round[3]])!;
   const positions=order.map(w=>prompt.indexOf(w));
   expect(positions[0]).toBeGreaterThanOrEqual(0);expect(positions[0]).toBeLessThan(positions[1]);expect(positions[1]).toBeLessThan(positions[2]);
  }
 });
 it("has spoken removal prompts and exact remaining words",()=>{
  for(const round of serbianRemovePartRounds){
   const compound=round[3]!.compoundWord!,removed=round[3]!.removedPart!;
   expect([removed+round[1],removed+"-"+round[1]]).toContain(compound);
   expect(serbianChallengeSpokenPrompt(round)).toContain("Која реч остаје?");
  }
 });
 it("places both moments in separate, mixed and staged flows",()=>{
  expect(serbianModes.map(x=>x.value)).toEqual(expect.arrayContaining(["oddOnset","removePart"]));
  expect(playableSoundRounds("sr","oddOnset")).toEqual(serbianOddOnsetRounds);
  expect(playableSoundRounds("sr","removePart")).toEqual(serbianRemovePartRounds);
  const all=createSoundPlayDeck(playableSoundRounds("sr","all"),"all",()=>0.42);
  expect(all.filter(r=>soundRoundStage(r)==="oddOnset")).toHaveLength(26);
  expect(all.filter(r=>soundRoundStage(r)==="removePart")).toHaveLength(12);
  const stages=createSoundPlayDeck(playableSoundRounds("sr","course"),"course",()=>0.42).map(soundRoundStage);
  expect(stages.indexOf("oddOnset")).toBeGreaterThan(stages.indexOf("onset"));
  expect(stages.indexOf("removePart")).toBeGreaterThan(stages.indexOf("compounds"));
 });
});
