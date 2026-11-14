import {describe,expect,it} from "vitest";
import {norwegianOddOnsetRounds,norwegianRemovePartRounds,norwegianChallengeSpokenPrompt,norwegianChallengeSourceIntegrity} from "../content/norwegianOralChallenges";
import {norwegianModes} from "../content/norwegianListeningPath";
import {playableSoundRounds} from "../content/playableSoundRounds";
import {createSoundPlayDeck,soundRoundStage} from "../content/soundRoundQueue";
describe("Norwegian oral challenges",()=>{
 it("has 16 hand-authored onset contrasts, 12 explicit compound removals and different answer pictures",()=>{
  expect(norwegianChallengeSourceIntegrity()).toEqual({odd:16,removal:12});
  expect(new Set([...norwegianOddOnsetRounds,...norwegianRemovePartRounds].map(r=>r[3]?.oralTaskId)).size).toBe(28);
 });
 it("reads three images in displayed order and decomposes compounds without guessing",()=>{
  for(const r of norwegianOddOnsetRounds){
   const selected=[r[2][2],r[2][0],r[2][1]];
   const prompt=norwegianChallengeSpokenPrompt([r[0],r[1],selected,r[3]])!.toLocaleLowerCase("nb-NO");
   expect(prompt.indexOf(selected[0])).toBeLessThan(prompt.indexOf(selected[1]));
  }
  for(const r of norwegianRemovePartRounds){
   expect(r[3]?.compoundWord?.replace(r[3]?.removedPart??"","")).toBe(r[1]);
   expect(norwegianChallengeSpokenPrompt(r)).toContain("Hvilket ord står igjen?");
  }
 });
 it("routes to individual, mixed and staged practice without changing other languages",()=>{
  expect(norwegianModes.map(m=>m.value)).toContain("oddOnset");
  expect(norwegianModes.map(m=>m.value)).toContain("removePart");
  expect(playableSoundRounds("nb","oddOnset")).toEqual(norwegianOddOnsetRounds);
  expect(playableSoundRounds("nb","removePart")).toEqual(norwegianRemovePartRounds);
  const all=createSoundPlayDeck(playableSoundRounds("nb","all"),"all",()=>0.4);
  expect(all.filter(r=>soundRoundStage(r)==="oddOnset")).toHaveLength(16);
  expect(all.filter(r=>soundRoundStage(r)==="removePart")).toHaveLength(12);
  const course=createSoundPlayDeck(playableSoundRounds("nb","course"),"course",()=>0.4);
  const stages=[...new Set(course.map(soundRoundStage))];
  expect(stages.indexOf("oddOnset")).toBeGreaterThan(stages.indexOf("onset"));
  expect(stages.indexOf("removePart")).toBeGreaterThan(stages.indexOf("compounds"));
 });
});
