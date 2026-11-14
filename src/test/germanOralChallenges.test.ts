import {describe,expect,it} from "vitest";
import {germanOddOnsetRounds,germanRemovePartRounds,germanChallengePicture,germanChallengeSpokenPrompt,germanChallengeSourceIntegrity} from "../content/germanOralChallenges";
import {germanModes} from "../content/germanListeningPath";
import {playableSoundRounds} from "../content/playableSoundRounds";
import {createSoundPlayDeck,soundRoundStage} from "../content/soundRoundQueue";
describe("German oral start-sound and part removal challenges",()=>{
 it("has 24 independently selected spoken onset trios and 19 compounds",()=>{
  expect(germanChallengeSourceIntegrity()).toEqual({odd:24,removal:19});
  expect(new Set([...germanOddOnsetRounds,...germanRemovePartRounds].map(r=>r[3]?.oralTaskId)).size).toBe(43);
 });
 it("uses phonemes, not initial letters, with distinct answer pictures",()=>{
  expect(germanOddOnsetRounds.find(r=>r[2][0]==="Schaf"&&r[2][1]==="Schiff")?.[1]).toBe("Katze");
  expect(germanOddOnsetRounds.find(r=>r[2][0]==="Sonne"&&r[2][1]==="Socke")?.[1]).toBe("Schaf");
  for(const r of [...germanOddOnsetRounds,...germanRemovePartRounds])expect(new Set(r[2].map(germanChallengePicture)).size).toBe(3);
 });
 it("listens only on demand and names each picture in its actual displayed order",()=>{
  for(const round of germanOddOnsetRounds){
   const order=[round[2][2],round[2][0],round[2][1]];
   const prompt=germanChallengeSpokenPrompt([round[0],round[1],order,round[3]])!;
   const places=order.map(w=>prompt.indexOf(w));
   expect(places[0]).toBeGreaterThanOrEqual(0);
   expect(places[0]).toBeLessThan(places[1]);
   expect(places[1]).toBeLessThan(places[2]);
  }
 });
 it("removes exactly one pronounced compound part and speaks the question",()=>{
  for(const r of germanRemovePartRounds){
   const a=r[1];
   expect(r[3]?.compoundWord).toBe(r[3]?.removedPart+a[0].toLocaleLowerCase("de-DE")+a.slice(1));
   expect(germanChallengeSpokenPrompt(r)).toContain("Welches Wort bleibt übrig?");
  }
 });
 it("routes into separate, mixed and stepwise decks",()=>{
  expect(germanModes.map(m=>m.value)).toEqual(expect.arrayContaining(["oddOnset","removePart"]));
  expect(playableSoundRounds("de","oddOnset")).toEqual(germanOddOnsetRounds);
  expect(playableSoundRounds("de","removePart")).toEqual(germanRemovePartRounds);
  const mixed=createSoundPlayDeck(playableSoundRounds("de","all"),"all",()=>0.27);
  expect(mixed.filter(r=>soundRoundStage(r)==="oddOnset")).toHaveLength(24);
  expect(mixed.filter(r=>soundRoundStage(r)==="removePart")).toHaveLength(19);
  const course=createSoundPlayDeck(playableSoundRounds("de","course"),"course",()=>0.27).map(soundRoundStage);
  expect(course.indexOf("oddOnset")).toBeGreaterThan(course.indexOf("onset"));
  expect(course.indexOf("removePart")).toBeGreaterThan(course.indexOf("compounds"));
 });
});
