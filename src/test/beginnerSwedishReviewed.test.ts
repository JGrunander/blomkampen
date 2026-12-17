import {describe,it,expect} from "vitest";
import manifest from "@/content/beginnerSwedishReviewed.json";
import {reviewedSwedishBeginnerBanks as banks,beginnerTaskId} from "@/content/beginnerSwedishReviewed";
import {beginnerPrefilledIndex,beginnerRoundLetters} from "@/content/beginnerThreeLevelPolicy";
import {newBeginnerSession,beginnerAdvance,beginnerCurrent} from "@/content/beginnerSession";
describe("Reviewed Swedish beginner bank",()=>{
 it("exposes all 150 exact source IDs with five keys and correct level policy",()=>{
  expect(new Set(manifest.rows.map(r=>r.id)).size).toBe(150);
  for(const level of ["easy","medium","hard"] as const){
   const source=manifest.rows.filter(r=>r.level===level);
   expect(banks[level]).toHaveLength(50);
   expect(banks[level].map(r=>beginnerTaskId(level,r.word))).toEqual(source.map(r=>r.id));
   for(const [i,r] of banks[level].entries()){
    expect(r.clue).toBe(source[i].clue);
    const tiles = beginnerRoundLetters(r.word, "ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ", () => .5);
    expect(tiles.slice(0, 3)).toEqual([...r.word]);
    expect(new Set(tiles.slice(3)).size).toBe(2);
    expect(tiles.slice(3).every(letter => /^[A-ZÅÄÖ]$/u.test(letter) && !r.word.includes(letter))).toBe(true);
   }
  }
  let session=newBeginnerSession(banks,()=>.5);
  for(const level of ["easy","medium","hard"] as const){
   if(level!=="easy")session=beginnerAdvance(session,banks,level,()=>.5);
   const seen=new Set<string>();
   for(let i=0;i<50;i++){
    const r=beginnerCurrent(session,banks);
    expect(seen.has(r.word)).toBe(false);seen.add(r.word);
    expect(beginnerPrefilledIndex(session.level)).toBe({easy: 0, medium: 2, hard: undefined}[level]);
    session=beginnerAdvance(session,banks,level,()=>.5);
   }
   expect(seen.size).toBe(50);
  }
 });
});