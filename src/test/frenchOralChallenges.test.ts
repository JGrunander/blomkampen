import {describe,expect,it} from "vitest";
import {frenchOddOnsetRounds,frenchRemovePartRounds,frenchChallengePicture,frenchChallengeSpokenPrompt,frenchChallengeSourceIntegrity} from "../content/frenchOralChallenges";
import {frenchModes} from "../content/frenchListeningPath";
import {playableSoundRounds} from "../content/playableSoundRounds";
import {createSoundPlayDeck,soundRoundStage} from "../content/soundRoundQueue";
describe("French two oral challenge modes",()=>{
 it("validates twenty-two trios and eighteen compounds",()=>{
  expect(frenchChallengeSourceIntegrity()).toEqual({odd:22,removal:18});
  expect(new Set([...frenchOddOnsetRounds,...frenchRemovePartRounds].map(r=>r[3]?.oralTaskId)).size).toBe(40);
 });
 it("uses pronounced /ʃ/ and /k/ phonemes and distinct pictures",()=>{
  expect(frenchOddOnsetRounds.find(r=>r[2][0]==="chat"&&r[2][1]==="chien")?.[1]).toBe("lune");
  expect(frenchOddOnsetRounds.find(r=>r[2][0]==="cochon"&&r[2][1]==="carotte")?.[1]).toBe("chien");
  for(const r of [...frenchOddOnsetRounds,...frenchRemovePartRounds])expect(new Set(r[2].map(frenchChallengePicture)).size).toBe(3);
 });
 it("speaks words in actual shuffled display order",()=>{
  for(const r of frenchOddOnsetRounds){
   const order=[r[2][2],r[2][0],r[2][1]];
   const prompt=frenchChallengeSpokenPrompt([r[0],r[1],order,r[3]])!;
   const places=order.map(w=>prompt.indexOf(w[0].toLocaleUpperCase("fr-FR")+w.slice(1)));
   expect(places[0]).toBeGreaterThanOrEqual(0);expect(places[0]).toBeLessThan(places[1]);expect(places[1]).toBeLessThan(places[2]);
  }
 });
 it("subtracts exactly the pronounced hyphenated first part",()=>{
  for(const r of frenchRemovePartRounds){
   expect(r[3]?.compoundWord).toBe(r[3]?.removedPart+"-"+r[1]);
   expect(frenchChallengeSpokenPrompt(r)).toContain("Quel mot reste ?");
  }
 });
 it("routes into separate, mixed and stepwise decks",()=>{
  expect(frenchModes.map(m=>m.value)).toEqual(expect.arrayContaining(["oddOnset","removePart"]));
  expect(playableSoundRounds("fr","oddOnset")).toEqual(frenchOddOnsetRounds);
  expect(playableSoundRounds("fr","removePart")).toEqual(frenchRemovePartRounds);
  const mixed=createSoundPlayDeck(playableSoundRounds("fr","all"),"all",()=>0.31);
  expect(mixed.filter(r=>soundRoundStage(r)==="oddOnset")).toHaveLength(22);
  expect(mixed.filter(r=>soundRoundStage(r)==="removePart")).toHaveLength(18);
  const stages=createSoundPlayDeck(playableSoundRounds("fr","course"),"course",()=>0.31).map(soundRoundStage);
  expect(stages.indexOf("oddOnset")).toBeGreaterThan(stages.indexOf("onset"));
  expect(stages.indexOf("removePart")).toBeGreaterThan(stages.indexOf("compounds"));
 });
});
