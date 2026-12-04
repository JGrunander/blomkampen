import {describe,it,expect} from "vitest";
import {italianOralIntake} from "../content/italianOralIntake";
describe("It06: isolated Italian oral intake",()=>{
 const c=italianOralIntake();
 it("preserves 245 unique base tasks over ten moments",()=>{
  expect(c).toHaveLength(245);expect(new Set(c.map(x=>x.id)).size).toBe(245);
  expect(Object.fromEntries(["sentence","syllables","onset","rhyme","ending","blend",
   "compounds","length","oddOnset","removePart"].map(x=>[x,c.filter(r=>r.moment===x).length])))
   .toEqual({sentence:36,syllables:58,onset:20,rhyme:18,ending:24,
    blend:27,compounds:18,length:10,oddOnset:20,removePart:14});
 });
 it("preserves all 94 explicit spoken counts and segments",()=>{
  expect(c.filter(x=>x.count!==null)).toHaveLength(94);
  for(const x of c.filter(x=>x.count!==null)){
   expect(x.count).toBe(x.referenceUnits.length);
   expect(x.answers).toEqual([String(x.count)]);
   expect(x.options).toHaveLength(0);
  }
 });
 it("keeps 151 visual candidates source-only; ten length pairs are not twenty base tasks",()=>{
  expect(c.filter(x=>x.options.length>0)).toHaveLength(151);
  expect(c.filter(x=>x.moment==="length")).toHaveLength(10);
  for(const x of c.filter(x=>x.options.length>0)){
   expect(x.options).toHaveLength(x.moment==="length"?2:3);
   for(const answer of x.answers)expect(x.options.map(p=>p.word)).toContain(answer);
  }
 });
 it("matches spoken and picture order for odd-onset trials",()=>{
  for(const x of c.filter(x=>x.moment==="oddOnset"))
   expect(x.referenceUnits).toEqual(x.options.map(p=>p.word));
 });
 it("keeps 10 base contrast tasks and exactly 20 single-answer oral directions",()=>{
  const trials=c.filter(x=>x.moment==="length");
  expect(trials).toHaveLength(10);
  expect(trials.flatMap(x=>x.trialVariants??[])).toHaveLength(20);
  for(const candidate of trials){
   expect(candidate.answers).toHaveLength(1);
   expect(candidate.referenceUnits).toHaveLength(1);
   expect(candidate.trialVariants?.map(t=>t.correctAnswer)).toEqual(candidate.options.map(x=>x.word));
   for(const t of candidate.trialVariants??[]){
    expect(t.heardWord).toBe(t.correctAnswer);
    expect(t.wrongAnswer).not.toBe(t.correctAnswer);
    expect(t.spokenReference).toContain(t.heardWord);
    expect(t.playable).toBe(false);
    expect(t.voiceAccepted).toBe(false);
   }
  }
 });
 it("keeps all true voice, picture and game acceptance open",()=>{
  for(const x of c){
   expect(x.voiceAccepted).toBe(false);expect(x.pictureAccepted).toBe(false);
   expect(x.browserAccepted).toBe(false);expect(x.ipadAccepted).toBe(false);
   expect(x.playable).toBe(false);
  }
 });
});
