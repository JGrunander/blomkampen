import {describe,it,expect} from "vitest";
import {japaneseOddOnsetRounds,japaneseRemovePartRounds,japaneseChallengePicture,japaneseChallengeSpokenPrompt,japaneseChallengeSourceIntegrity} from "../content/japaneseOralChallenges";
import {japaneseModes} from "../content/localSoundPlay";
import {playableSoundRounds} from "../content/playableSoundRounds";
import {createSoundPlayDeck,soundRoundStage} from "../content/soundRoundQueue";
describe("Japanese mora and compound removal",()=>{
 it("checks authored answers and IDs",()=>{
  expect(japaneseChallengeSourceIntegrity()).toEqual({odd:31,removal:20});
  expect(new Set([...japaneseOddOnsetRounds,...japaneseRemovePartRounds].map(r=>r[3]?.oralTaskId)).size).toBe(51);
 });
 it("respects Japanese け and ケ and distinct picture semantics",()=>{
  expect(japaneseOddOnsetRounds.find(r=>r[2][0]==="ケーキ"&&r[2][1]==="けいと")?.[1]).toBe("ねこ");
  for(const r of japaneseOddOnsetRounds)expect(new Set(r[2].map(japaneseChallengePicture)).size).toBe(3);
 });
 it("speaks words in exactly the displayed randomized picture order",()=>{
  for(const r of japaneseOddOnsetRounds){
   const order=[r[2][2],r[2][0],r[2][1]];
   const p=japaneseChallengeSpokenPrompt([r[0],r[1],order,r[3]])!;
   const positions=order.map(w=>p.indexOf(w));
   expect(positions[0]).toBeGreaterThanOrEqual(0);
   expect(positions[0]).toBeLessThan(positions[1]);
   expect(positions[1]).toBeLessThan(positions[2]);
  }
 });
 it("subtracts exactly the audible part from compounds",()=>{
  for(const r of japaneseRemovePartRounds){
   expect(r[3]!.compoundWord).toBe(r[3]!.removedPart!+r[1]);
   expect(japaneseChallengeSpokenPrompt(r)).toContain("のこるかな？");
   expect(new Set(r[2].map(japaneseChallengePicture)).size).toBe(3);
  }
 });
 it("routes independent choices and mixed/course without folding in memory",()=>{
  expect(japaneseModes.map(m=>m.value)).toEqual(expect.arrayContaining(["oddOnset","removePart"]));
  expect(playableSoundRounds("ja","oddOnset")).toEqual(japaneseOddOnsetRounds);
  expect(playableSoundRounds("ja","removePart")).toEqual(japaneseRemovePartRounds);
  const mixed=createSoundPlayDeck(playableSoundRounds("ja","all"),"all",()=>0.42);
  expect(mixed.filter(r=>soundRoundStage(r)==="oddOnset")).toHaveLength(31);
  expect(mixed.filter(r=>soundRoundStage(r)==="removePart")).toHaveLength(20);
  const stages=createSoundPlayDeck(playableSoundRounds("ja","course"),"course",()=>0.42).map(soundRoundStage);
  expect(stages.indexOf("removePart")).toBeGreaterThan(stages.indexOf("compounds"));
  expect(stages.indexOf("oddOnset")).toBeGreaterThan(stages.indexOf("onset"));
  expect(stages.indexOf("memory")).toBe(-1);
 });
});
