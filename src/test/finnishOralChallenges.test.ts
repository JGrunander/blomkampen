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
  expect(finnishChallengeSourceIntegrity()).toEqual({odd:48,removal:57});
  expect(new Set([...finnishOddOnsetRounds,...finnishRemovePartRounds].map(r=>r[3]?.oralTaskId)).size).toBe(105);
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
  expect(mixed.filter(r=>soundRoundStage(r)==="oddOnset")).toHaveLength(48);
  expect(mixed.filter(r=>soundRoundStage(r)==="removePart")).toHaveLength(57);
  const course=createSoundPlayDeck(playableSoundRounds("fi","course"),"course",()=>0.4);
  const stages=[...new Set(course.map(soundRoundStage))];
  expect(stages.indexOf("oddOnset")).toBeGreaterThan(stages.indexOf("onset"));
  expect(stages.indexOf("removePart")).toBeGreaterThan(stages.indexOf("compounds"));
 });
});

it("preserves all approved source IDs, exact facit, language isolation, images and both queues",()=>{
 const accepted=new Set([...selection.oddOnset,...selection.removePart]);
 const active=[...finnishOddOnsetRounds,...finnishRemovePartRounds];
 expect(accepted.size).toBe(75);
 const fixes=new Map(selection.corrections.map(c=>[c.id,c] as const));
 expect(fixes.size).toBe(10);
 const added = ["fi-remove-part-draft-20261122-2000-021","fi-remove-part-draft-20261122-2000-032","fi-remove-part-draft-20261122-2000-033","fi-remove-part-draft-20261122-2000-034"];
 expect(added.every(id=>accepted.has(id))).toBe(true);
 expect(finnishRemovePartRounds.filter(r=>added.includes(r[3]?.oralTaskId??'')).map(r=>[r[3]?.compoundWord,r[3]?.removedPart,r[1]])).toEqual([["congarumpu","conga","rumpu"],["gondolihissi","gondoli","hissi"],["herätyskello","herätys","kello"],["sekuntikello","sekunti","kello"]]);
 const expectedOptions=(id:string,options:string[])=>options.map(w=>fixes.get(id)?.replacements.find(c=>c.from===w)?.to??w);
 expect(active.filter(r=>accepted.has(r[3]!.oralTaskId!)).map(r=>r[3]!.oralTaskId!).sort()).toEqual([...accepted].sort());
 expect(active.some(r=>selection.parked.some(p=>p.id===r[3]?.oralTaskId))).toBe(false);
 const oddKeys=new Set<string>(); const removalKeys=new Set<string>();
 for (const [question,answer,options,meta] of active){
  expect(options).toContain(answer); expect(options).toHaveLength(3);
  expect(new Set(options.map(w=>finnishPictures[w].replace(/\uFE0F/g,""))).size).toBe(3);
  if(meta!.stage==="oddOnset"){
   const key=[...options].sort().join("|");expect(oddKeys.has(key)).toBe(false);oddKeys.add(key);
   const pair=options.filter(w=>w!==answer);expect(pair[0][0]).toBe(pair[1][0]);expect(pair[0][0]).not.toBe(answer[0]);
   const src=oddSource.tasks.find(t=>t.id===meta!.oralTaskId);if(src){expect(answer).toBe(src.answer);expect(options).toEqual(expectedOptions(src.id,src.spokenWords));expect(meta!.answerExplanation).toBe(fixes.get(src.id)?.answerExplanation??src.answerExplanation);}
   expect(shortSoundPrompt([question,answer,options,meta],"fi")).toBe(options.join(" … "));
  }else{
   const key=[meta!.compoundWord,meta!.removedPart,answer].join("|");expect(removalKeys.has(key)).toBe(false);removalKeys.add(key);
   const src=removalSource.tasks.find(t=>t.id===meta!.oralTaskId);if(src){expect(answer).toBe(src.answer);expect(options).toEqual(expectedOptions(src.id,src.choices));expect(meta!.answerExplanation).toBe(fixes.get(src.id)?.answerExplanation??src.answerExplanation);expect(meta!.compoundWord).toBe(src.compoundWord);expect(meta!.removedPart).toBe(src.removedPart);}
  }
 }
 for(const mode of ["all","course"] as const){const ids=createSoundPlayDeck(playableSoundRounds("fi",mode),mode,()=>0.4).map(r=>r[3]?.oralTaskId).filter(id=>id&&accepted.has(id));expect(ids.sort()).toEqual([...accepted].sort());}
 for(const lang of ["sv","en","nb"] as const)for(const mode of ["oddOnset","removePart"] as const)expect(playableSoundRounds(lang,mode).some(r=>accepted.has(r[3]?.oralTaskId??""))).toBe(false);
});

it("preserves each original facit while correcting ten ambiguous picture-label sets",()=>{
 const active=[...finnishOddOnsetRounds,...finnishRemovePartRounds];
 const source=[...oddSource.tasks,...removalSource.tasks];
 for(const c of selection.corrections){
  const row=source.find(t=>t.id===c.id)!;
  const round=active.find(t=>t[3]?.oralTaskId===c.id)!;
  expect(round).toBeDefined();expect(round[1]).toBe(row.answer);
  for(const {from,to} of c.replacements){expect(round[2]).not.toContain(from);expect(round[2]).toContain(to);expect(finnishPictures[to]).toBeTruthy();}
  expect(round[3]?.answerExplanation).toBe(c.answerExplanation);
 }
});

it("activates exactly the three re-reviewed generic remaining words without changing their source facit",()=>{
 const expected = [["suihkulähde","lähde","suihku"],["hammasratas","ratas","hammas"],["rullaluistin","rulla","luistin"]];
 const ids = ["fi-remove-part-draft-20261122-2000-023","fi-remove-part-draft-20261122-2000-026","fi-remove-part-draft-20261122-2000-030"];
 const active=finnishRemovePartRounds.filter(r=>ids.includes(r[3]?.oralTaskId??""));
 expect(active.map(r=>[r[3]?.compoundWord,r[3]?.removedPart,r[1]])).toEqual(expected);
 expect(active.map(r=>r[3]?.oralTaskId)).toEqual(ids);
});

it("activates exactly the five additional generic Finnish remaining words, preserving original facit and ID",()=>{
 const expected = [["jakoavain","jako","avain"],["pesusieni","pesu","sieni"],["helmitaulu","helmi","taulu"],["soittokello","soitto","kello"],["pelastusrengas","pelastus","rengas"]];
 const ids = ["fi-remove-part-draft-20261122-2000-017","fi-remove-part-draft-20261122-2000-018","fi-remove-part-draft-20261122-2000-022","fi-remove-part-draft-20261122-2000-024","fi-remove-part-draft-20261122-2000-039"];
 const active=finnishRemovePartRounds.filter(r=>ids.includes(r[3]?.oralTaskId??""));
 expect(active.map(r=>[r[3]?.compoundWord,r[3]?.removedPart,r[1]])).toEqual(expected);
 expect(active.map(r=>r[3]?.oralTaskId)).toEqual(ids);
});
