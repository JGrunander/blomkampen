import {describe,it,expect} from "vitest";
import type {SoundPlayRound} from "../content/swedishSoundPlayWords";
import {hasExactPartRemovalBoundary} from "../content/soundPartRemoval";
import {swedishRemovePartRounds,swedishChallengeSourceIntegrity} from "../content/swedishOralChallenges";
import {englishRemovePartRounds,englishChallengeSourceIntegrity} from "../content/englishOralChallenges";
import {finnishRemovePartRounds,finnishChallengeSourceIntegrity} from "../content/finnishOralChallenges";
import {norwegianRemovePartRounds,norwegianChallengeSourceIntegrity} from "../content/norwegianOralChallenges";
import {danishRemovePartRounds,danishChallengeSourceIntegrity} from "../content/danishOralChallenges";

const cases: Array<[string, SoundPlayRound[], () => {odd:number;removal:number}]> = [
  ["sv",swedishRemovePartRounds,swedishChallengeSourceIntegrity],
  ["en",englishRemovePartRounds,englishChallengeSourceIntegrity],
  ["fi",finnishRemovePartRounds,finnishChallengeSourceIntegrity],
  ["nb",norwegianRemovePartRounds,norwegianChallengeSourceIntegrity],
  ["da",danishRemovePartRounds,danishChallengeSourceIntegrity]
];
describe("Bornholmslek – exact spoken word-part boundary",()=>{
 for(const [language,rounds,validate] of cases){
  it(language+" accepts each reviewed original compound only at a word edge",()=>{
   expect(validate().removal).toBe(rounds.length);
   for(const [,answer,,meta] of rounds){
    expect(meta?.stage).toBe("removePart");
    expect(hasExactPartRemovalBoundary(meta!.compoundWord!,meta!.removedPart!,answer)).toBe(true);
   }
  });
 }
 it("rejects empty, interior and unrelated substring subtraction",()=>{
  expect(hasExactPartRemovalBoundary("sunCATflower","CAT","sunflower")).toBe(false);
  expect(hasExactPartRemovalBoundary("catdogcat","dog","catcat")).toBe(false);
  expect(hasExactPartRemovalBoundary("treehouse","","treehouse")).toBe(false);
  expect(hasExactPartRemovalBoundary("treehouse","tree","fish")).toBe(false);
  expect(hasExactPartRemovalBoundary("treehouse","tree","house")).toBe(true);
  expect(hasExactPartRemovalBoundary("treehouse","house","tree")).toBe(true);
 });
});
