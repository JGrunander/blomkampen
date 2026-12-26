import removalSelection from "../content/soundPlay/sv-remove-part-reviewed-selection.json";
import {hasExactPartRemovalBoundary} from "../content/soundPartRemoval";
import {soundPlayPictures,soundPictureContrastKey} from "../content/swedishSoundPlayWords";
import {reviewedSwedishOddOnsetIds} from "../content/swedishOddOnsetReviewed";
import {shortSoundPrompt} from "../content/soundPlayAdaptive";
import {describe,expect,it} from "vitest";
import {swedishOddOnsetRounds,swedishRemovePartRounds,swedishChallengeSourceIntegrity,swedishChallengeSpokenPrompt} from "../content/swedishOralChallenges";
import {playableSoundRounds as everySoundRound} from "../content/playableSoundRounds";
import {isSwedishAddedRound} from "@/content/swedishSoundPlayAdditions";
import {createSoundPlayDeck,soundRoundStage} from "../content/soundRoundQueue";
import {swedishPracticeModes} from "../content/swedishListeningPath";
// These checks describe the earlier banks; swedishSoundPlayAdditions.test.ts covers the exercises added later.
const playableSoundRounds: typeof everySoundRound = (...args) => everySoundRound(...args).filter(round => !isSwedishAddedRound(round));
describe("svenska nya muntliga moment",()=>{
 it("has 113 distinct odd-sound trios and reads the shuffled words in displayed order",()=>{
  expect(swedishChallengeSourceIntegrity()).toEqual({odd:113,removal:181});
  expect(new Set(swedishOddOnsetRounds.map(r=>r[3]?.oralTaskId)).size).toBe(113);
  for(const r of swedishOddOnsetRounds){
   const choices=[r[2][2],r[2][0],r[2][1]];
   const text=swedishChallengeSpokenPrompt([r[0],r[1],choices,r[3]])!;
   expect(text).toContain("Vilket ord börjar annorlunda?");
   expect(text.toLocaleLowerCase("sv").indexOf(choices[0])).toBeLessThan(text.toLocaleLowerCase("sv").indexOf(choices[1]));
  }
 });
 it("preserves 18 original and adds 148 reviewed explicit deletions and explanatory correct answers",()=>{
  expect(swedishRemovePartRounds).toHaveLength(181);
  for(const r of swedishRemovePartRounds){
   expect(r[3]?.compoundWord?.replace(r[3]?.removedPart??"","")).toBe(r[1]);
   expect(r[3]?.answerExplanation).toContain(r[1]);
   expect(swedishChallengeSpokenPrompt(r)).toContain("Ta bort");
  }
 });
 it("includes both modes in individual, mixed and staged training",()=>{
  expect(swedishPracticeModes.map(x=>x.value)).toContain("oddOnset");
  expect(swedishPracticeModes.map(x=>x.value)).toContain("removePart");
  expect(playableSoundRounds("sv","oddOnset")).toEqual(swedishOddOnsetRounds);
  expect(playableSoundRounds("sv","removePart")).toEqual(swedishRemovePartRounds);
  const mixed=createSoundPlayDeck(playableSoundRounds("sv","all"),"all",()=>0.4);
  expect(mixed.filter(r=>soundRoundStage(r)==="oddOnset")).toHaveLength(113);
  expect(mixed.filter(r=>soundRoundStage(r)==="removePart")).toHaveLength(181);
  const course=createSoundPlayDeck(playableSoundRounds("sv","course"),"course",()=>0.4);
  const order=[...new Set(course.map(soundRoundStage))];
  expect(order.indexOf("oddOnset")).toBeGreaterThan(order.indexOf("onset"));
  expect(order.indexOf("removePart")).toBeGreaterThan(order.indexOf("compounds"));
 });
});

it("preserves sixteen original rounds and imports all 97 existing source IDs exactly once through each actual queue",()=>{
 const ids=(rounds:typeof swedishOddOnsetRounds)=>rounds.filter(r=>soundRoundStage(r)==="oddOnset").map(r=>r[3]?.oralTaskId);
 const selected=new Set(reviewedSwedishOddOnsetIds);
 expect(selected.size).toBe(97);
 const allIds=ids(swedishOddOnsetRounds);
 expect(allIds.filter(id=>!selected.has(id!))).toEqual(Array.from({length:16},(_,i)=>"sv-odd-onset-"+String(i+1).padStart(3,"0")));
 const pairs=swedishOddOnsetRounds.map(r=>JSON.stringify(r[2].filter(w=>w!==r[1]).sort()));
 expect(new Set(pairs).size).toBe(113);
 for(const mode of ["oddOnset","all","course"] as const){
  const deck=createSoundPlayDeck(playableSoundRounds("sv",mode),mode,()=>0.437);
  expect(new Set(ids(deck))).toEqual(new Set(allIds));
  expect(ids(deck)).toHaveLength(113);
  for(const round of deck.filter(r=>selected.has(r[3]?.oralTaskId??""))){
   expect(shortSoundPrompt(round,"sv")).toBe(round[2].join(" … "));
   expect(round[3]?.answerExplanation?.toLocaleLowerCase("sv")).toContain(round[1].toLocaleLowerCase("sv"));
  }
 }
 expect(ids(playableSoundRounds("en","oddOnset")).some(id=>selected.has(id!))).toBe(false);
});

it("preserves the original 18 removal IDs and includes exactly the independent reviewed manifest in every actual Swedish deck",()=>{
 const legacy=Array.from({length:18},(_,i)=>"sv-remove-part-"+String(i+1).padStart(3,"0"));
 const approved=new Set(removalSelection.ids);
 expect(approved.size).toBe(163);
 expect(removalSelection.rows.map(r=>r.id).sort()).toEqual([...approved].sort());
 expect(removalSelection.parked).toHaveLength(25);
 const expected=[...legacy,...approved].sort();
 const removedIds=(rounds:typeof swedishRemovePartRounds)=>rounds.filter(r=>soundRoundStage(r)==="removePart").map(r=>r[3]!.oralTaskId!);
 for(const mode of ["removePart","all","course"] as const){
  const deck=createSoundPlayDeck(playableSoundRounds("sv",mode),mode,()=>0.437);
  expect(removedIds(deck).sort()).toEqual(expected);
  for(const round of deck.filter(r=>approved.has(r[3]?.oralTaskId??""))){
   const source=removalSelection.rows.find(r=>r.id===round[3]?.oralTaskId)!;
   expect(round[1]).toBe(source.answer);
   expect([...round[2]].sort()).toEqual([...source.options].sort());
   expect(round[3]?.compoundWord).toBe(source.compoundWord);
   expect(round[3]?.removedPart).toBe(source.removedPart);
   expect(round[3]?.answerExplanation).toBe(source.answerExplanation);
   expect(hasExactPartRemovalBoundary(source.compoundWord,source.removedPart,source.answer)).toBe(true);
   expect(round[2].every(w=>!!soundPlayPictures[w])).toBe(true);
   expect(new Set(round[2].map(soundPictureContrastKey)).size).toBe(3);
   expect(shortSoundPrompt(round,"sv")).toBe(source.compoundWord+" … utan … "+source.removedPart);
  }
 }
 expect(removedIds(playableSoundRounds("en","removePart")).some(id=>approved.has(id))).toBe(false);
 expect(new Set(removalSelection.rows.map(r=>r.compoundWord)).size).toBe(163);
 expect(removalSelection.parked.some(r=>approved.has(r.id))).toBe(false);
});

it("activates exactly fifteen re-reviewed standalone ball and cookie rest-word IDs without counting permutations",()=>{
 const expected=["sv-remove-part-023","sv-remove-part-024","sv-remove-part-025","sv-remove-part-062","sv-remove-part-063","sv-remove-part-064","sv-remove-part-065","sv-remove-part-next50c-20261122-013","sv-remove-part-next50c-20261122-014","sv-remove-part-next51d-20261122-033","sv-remove-part-next51d-20261122-034","sv-remove-part-next51d-20261122-036","sv-remove-part-next51d-20261122-037","sv-remove-part-next51d-20261122-038","sv-remove-part-next51d-20261122-039"];
 const delta=removalSelection.activation20261207;
 expect(delta.addedIds).toEqual(expected);
 expect(delta.priorParking.map(r=>r.id)).toEqual(expected);
 expect(removalSelection.ids.filter(id=>!expected.includes(id))).toHaveLength(148);
 expect(removalSelection.parked.every(r=>!expected.includes(r.id))).toBe(true);
 for(const mode of ["removePart","all","course"] as const){
  const deck=createSoundPlayDeck(playableSoundRounds("sv",mode),mode,()=>0.437);
  const added=deck.filter(r=>expected.includes(r[3]?.oralTaskId??""));
  expect(added.map(r=>r[3]?.oralTaskId).sort()).toEqual([...expected].sort());
  expect(added.filter(r=>r[1]==="boll")).toHaveLength(13);
  expect(added.filter(r=>r[1]==="kaka")).toHaveLength(2);
  expect(new Set(added.map(r=>r[3]?.compoundWord)).size).toBe(15);
 }
});
