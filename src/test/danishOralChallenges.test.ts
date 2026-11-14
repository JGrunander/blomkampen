import {describe,expect,it} from "vitest";
import {danishOddOnsetRounds,danishRemovePartRounds,danishChallengeSpokenPrompt,danishChallengeSourceIntegrity} from "../content/danishOralChallenges";
import {danishModes} from "../content/danishListeningPath";
import {playableSoundRounds} from "../content/playableSoundRounds";
import {createSoundPlayDeck,soundRoundStage} from "../content/soundRoundQueue";
describe("Danish oral challenges",()=>{
 it("checks 16 onset trios and 12 compound deletions",()=>{
  expect(danishChallengeSourceIntegrity()).toEqual({odd:16,removal:12});
  expect(new Set([...danishOddOnsetRounds,...danishRemovePartRounds].map(r=>r[3]?.oralTaskId)).size).toBe(28);
 });
 it("respects displayed order and explicitly removed compound components",()=>{
  for(const r of danishOddOnsetRounds){
   const options=[r[2][2],r[2][0],r[2][1]];
   const words=danishChallengeSpokenPrompt([r[0],r[1],options,r[3]])!.toLocaleLowerCase("da-DK");
   expect(words.indexOf(options[0])).toBeLessThan(words.indexOf(options[1]));
  }
  for(const r of danishRemovePartRounds){
   expect(r[3]?.compoundWord?.replace(r[3]?.removedPart??"","")).toBe(r[1]);
   expect(danishChallengeSpokenPrompt(r)).toContain("Hvilket ord er tilbage?");
  }
 });
 it("routes individually, in mixed decks and stepwise after earlier levels",()=>{
  expect(danishModes.map(m=>m.value)).toContain("oddOnset");
  expect(danishModes.map(m=>m.value)).toContain("removePart");
  expect(playableSoundRounds("da","oddOnset")).toEqual(danishOddOnsetRounds);
  expect(playableSoundRounds("da","removePart")).toEqual(danishRemovePartRounds);
  const all=createSoundPlayDeck(playableSoundRounds("da","all"),"all",()=>0.4);
  expect(all.filter(r=>soundRoundStage(r)==="oddOnset")).toHaveLength(16);
  expect(all.filter(r=>soundRoundStage(r)==="removePart")).toHaveLength(12);
  const stages=[...new Set(createSoundPlayDeck(playableSoundRounds("da","course"),"course",()=>0.4).map(soundRoundStage))];
  expect(stages.indexOf("oddOnset")).toBeGreaterThan(stages.indexOf("onset"));
  expect(stages.indexOf("removePart")).toBeGreaterThan(stages.indexOf("compounds"));
 });
});
