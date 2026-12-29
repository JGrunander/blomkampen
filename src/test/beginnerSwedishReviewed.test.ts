import {describe,it,expect} from "vitest";
import manifest from "@/content/beginnerSwedishReviewed.json";
import {reviewedSwedishBeginnerBanks as banks,beginnerTaskId} from "@/content/beginnerSwedishReviewed";
import {beginnerVisibleKeys} from "@/content/beginnerThreeLevelPolicy";
import {newBeginnerSession,beginnerAdvance,beginnerCurrent,beginnerPreFilled} from "@/content/beginnerSession";
describe("Reviewed Swedish beginner bank",()=>{
 it("exposes all 150 exact source IDs with five keys and correct level policy",()=>{
  expect(new Set(manifest.rows.map(r=>r.id)).size).toBe(150);
  for(const level of ["easy","medium","hard"] as const){
   const source=manifest.rows.filter(r=>r.level===level);
   expect(banks[level]).toHaveLength(50);
   expect(banks[level].map(r=>beginnerTaskId(level,r.word))).toEqual(source.map(r=>r.id));
   for(const [i,r] of banks[level].entries()){
    expect(r.clue).toBe(source[i].clue);
    expect([...beginnerVisibleKeys(r)].sort()).toEqual([...r.word,...source[i].incorrectKeys].sort());
   }
  }
  let session=newBeginnerSession(banks,()=>.5);
  for(const level of ["easy","medium","hard"] as const){
   if(level!=="easy")session=beginnerAdvance(session,banks,level,()=>.5);
   const seen=new Set<string>();
   for(let i=0;i<50;i++){
    const r=beginnerCurrent(session,banks);
    expect(seen.has(r.word)).toBe(false);seen.add(r.word);
    expect([...beginnerPreFilled(session,banks)]).toEqual(level==="easy"?[r.word[0]]:level==="medium"?[r.word[2]]:[]);
    session=beginnerAdvance(session,banks,level,()=>.5);
   }
   expect(seen.size).toBe(50);
  }
 });
});