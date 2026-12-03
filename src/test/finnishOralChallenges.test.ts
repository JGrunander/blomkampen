import {describe,expect,it} from "vitest";
import {finnishOddOnsetRounds,finnishRemovePartRounds,finnishChallengeSpokenPrompt,finnishChallengeSourceIntegrity} from "../content/finnishOralChallenges";
import {finnishModes} from "../content/finnishListeningPath";
import {playableSoundRounds} from "../content/playableSoundRounds";
import {createSoundPlayDeck,soundRoundStage} from "../content/soundRoundQueue";
import selection from "../content/soundPlay/fi-challenge-reviewed-selection.json";
import oddSource from "../content/soundPlay/fi-odd-onset-draft-20261122.json";
import removalSource from "../content/soundPlay/fi-remove-part-44-draft-20261122-2000.json";
import {finnishPictures} from "../content/finnishListeningPath";
import {shortSoundPrompt} from "../content/soundPlayAdaptive";
describe("Finnish oral challenges",()=>{
 it("validates legacy and reviewed unique phoneme trios and compound deletions",()=>{
  expect(finnishChallengeSourceIntegrity()).toEqual({odd:40,removal:43});
  expect(new Set([...finnishOddOnsetRounds,...finnishRemovePartRounds].map(r=>r[3]?.oralTaskId)).size).toBe(83);
  for(const r of finnishOddOnsetRounds){
   const order=[r[2][2],r[2][0],r[2][1]];
   const text=finnishChallengeSpokenPrompt([r[0],r[1],order,r[3]])!.toLocaleLowerCase("fi-FI");
   expect(text.indexOf(order[0])).toBeLessThan(text.indexOf(order[1]));
  }
 });
 it("explains each removed word part without inventing alternative answers",()=>{
  for(const r of finnishRemovePartRounds){
   expect(r[3]?.compoundWord?.replace(r[3]?.removedPart??"","")).toBe(r[1]);
   expect(r[3]?.answerExplanation).toContain(r[1]);
   expect(finnishChallengeSpokenPrompt(r)).toContain("Mikä sana jää jäljelle?");
  }
 });
 it("includes both challenges in individual, mixed and staged modes",()=>{
  expect(finnishModes.map(x=>x.value)).toContain("oddOnset");
  expect(finnishModes.map(x=>x.value)).toContain("removePart");
  expect(playableSoundRounds("fi","oddOnset")).toEqual(finnishOddOnsetRounds);
  expect(playableSoundRounds("fi","removePart")).toEqual(finnishRemovePartRounds);
  const mixed=createSoundPlayDeck(playableSoundRounds("fi","all"),"all",()=>0.4);
  expect(mixed.filter(r=>soundRoundStage(r)==="oddOnset")).toHaveLength(40);
  expect(mixed.filter(r=>soundRoundStage(r)==="removePart")).toHaveLength(43);
  const course=createSoundPlayDeck(playableSoundRounds("fi","course"),"course",()=>0.4);
  const stages=[...new Set(course.map(soundRoundStage))];
  expect(stages.indexOf("oddOnset")).toBeGreaterThan(stages.indexOf("onset"));
  expect(stages.indexOf("removePart")).toBeGreaterThan(stages.indexOf("compounds"));
 });
});

it("preserves all approved source IDs, exact facit, language isolation, images and both queues",()=>{
 const accepted=new Set([...selection.oddOnset,...selection.removePart]);
 const active=[...finnishOddOnsetRounds,...finnishRemovePartRounds];
 expect(accepted.size).toBe(53);
 expect(active.filter(r=>accepted.has(r[3]!.oralTaskId!)).map(r=>r[3]!.oralTaskId!).sort()).toEqual([...accepted].sort());
 expect(active.some(r=>selection.parked.some(p=>p.id===r[3]?.oralTaskId))).toBe(false);
 const oddKeys=new Set<string>(); const removalKeys=new Set<string>();
 for (const [question,answer,options,meta] of active){
  expect(options).toContain(answer); expect(options).toHaveLength(3);
  expect(new Set(options.map(w=>finnishPictures[w].replace(/\uFE0F/g,""))).size).toBe(3);
  if(meta!.stage==="oddOnset"){
   const key=[...options].sort().join("|");expect(oddKeys.has(key)).toBe(false);oddKeys.add(key);
   const pair=options.filter(w=>w!==answer);expect(pair[0][0]).toBe(pair[1][0]);expect(pair[0][0]).not.toBe(answer[0]);
   const src=oddSource.tasks.find(t=>t.id===meta!.oralTaskId);if(src){expect(answer).toBe(src.answer);expect(options).toEqual(src.spokenWords);expect(meta!.answerExplanation).toBe(src.answerExplanation);}
   expect(shortSoundPrompt([question,answer,options,meta],"fi")).toBe(options.join(" … "));
  }else{
   const key=[meta!.compoundWord,meta!.removedPart,answer].join("|");expect(removalKeys.has(key)).toBe(false);removalKeys.add(key);
   const src=removalSource.tasks.find(t=>t.id===meta!.oralTaskId);if(src){expect(answer).toBe(src.answer);expect(options).toEqual(src.choices);expect(meta!.answerExplanation).toBe(src.answerExplanation);expect(meta!.compoundWord).toBe(src.compoundWord);expect(meta!.removedPart).toBe(src.removedPart);}
  }
 }
 for(const mode of ["all","course"] as const){const ids=createSoundPlayDeck(playableSoundRounds("fi",mode),mode,()=>0.4).map(r=>r[3]?.oralTaskId).filter(id=>id&&accepted.has(id));expect(ids.sort()).toEqual([...accepted].sort());}
 for(const lang of ["sv","en","nb"] as const)for(const mode of ["oddOnset","removePart"] as const)expect(playableSoundRounds(lang,mode).some(r=>accepted.has(r[3]?.oralTaskId??""))).toBe(false);
});
