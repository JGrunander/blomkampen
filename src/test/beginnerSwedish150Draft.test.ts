import {describe,it,expect} from "vitest";
import {beginnerSwedishWords} from "../content/beginnerWords";
import {swedishBeginnerDraftBanks,swedishBeginnerDraftCount,swedishMediumCandidates,swedishHardCandidates} from "../content/beginnerSwedishThreeLevelDraft";
import {assertCandidate,beginnerVisibleKeys,countUniqueBeginnerTargets,firstLetterRevealed} from "../content/beginnerThreeLevelPolicy";
describe("150 Swedish beginner source candidates (not activated)",()=>{
 it("holds exactly 50 source candidates in each level and 150 distinct targets",()=>{
  expect(beginnerSwedishWords.length).toBe(50);
  expect(swedishBeginnerDraftCount).toEqual({easy:50,medium:50,hard:50,uniqueTargets:150,newlyPlayable:0});
  expect(countUniqueBeginnerTargets(swedishBeginnerDraftBanks)).toBe(150);
 });
 it("has unique, complete three-character words, individual clues and two distinct incorrect keys",()=>{
  const rows=Object.values(swedishBeginnerDraftBanks).flat();
  for(const row of rows){
   expect(()=>assertCandidate(row)).not.toThrow();
   expect(beginnerVisibleKeys(row).size).toBe(5);
   expect(row.clue.length).toBeGreaterThan(10);
   expect(row.clue.toUpperCase()).not.toContain(row.word);
  }
  expect(new Set(rows.map(row=>row.clue)).size).toBe(150);
 });
 it("Easy prefills only first letter; Medium and Hard start with blank slots",()=>{
  for(const row of swedishBeginnerDraftBanks.easy)expect([...firstLetterRevealed(row)]).toEqual([row.word[0]]);
  for(const row of [...swedishBeginnerDraftBanks.medium,...swedishBeginnerDraftBanks.hard])
   expect(firstLetterRevealed(row).size).toBe(0);
 });
 it("Hard has a named candidate sound confusion that is one of the two incorrect keys",()=>{
  for(const row of swedishHardCandidates){
   expect(row.nearSoundKey).toBeTruthy();
   expect(row.incorrectKeys).toContain(row.nearSoundKey);
   expect(row.nativeSpeechApproved).toBe(false);
   expect(row.playable).toBe(false);
  }
  for(const row of swedishMediumCandidates)expect(row.playable).toBe(false);
 });
});
