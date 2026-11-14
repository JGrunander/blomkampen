import {describe,expect,it} from "vitest";
import {icelandicEndingSourceDraft,icelandicEndingDraftRounds} from "../content/icelandicEndingDraft";
describe("Icelandic Is06 final-sound SOURCE DRAFT - not a playable locale",()=>{
 const source=icelandicEndingSourceDraft;
 const lookup=new Map(source.endingGroups.flatMap(g=>g.items.map(w=>[w.word,{...w,endingClass:g.endingClass}] as const)));
 it("keeps 21 distinct speech targets in five independently authored provisional ending classes",()=>{
   expect(source.language).toBe("is");expect(source.status).toBe("source-draft-not-playable");
   expect(source.endingGroups).toHaveLength(5);expect(source.tasks).toHaveLength(21);
   expect(lookup.size).toBe(21);expect(new Set(source.tasks.map(t=>t.answer)).size).toBe(21);
   for(const g of source.endingGroups)for(const w of g.items)expect(w.word.endsWith(g.writtenFinal)).toBe(true);
 });
 it("rejects ambiguous, identically pictured, or same-ending distractors for every draft",()=>{
   for(const task of source.tasks){
     const answer=lookup.get(task.answer)!;const cue=lookup.get(task.cue)!;
     expect(task.answer).not.toBe(task.cue);expect(cue.endingClass).toBe(answer.endingClass);
     expect(task.endingClass).toBe(answer.endingClass);expect(task.distractors).toHaveLength(2);
     const options=[answer,...task.distractors.map(w=>lookup.get(w)!)];
     expect(new Set(options.map(x=>x.word)).size).toBe(3);
     expect(new Set(options.map(x=>x.picture)).size).toBe(3);
     expect(new Set(options.map(x=>x.semanticCategory)).size).toBe(3);
     expect(new Set(options.map(x=>x.endingClass)).size).toBe(3);
   }
 });
 it("prepares answer placement without activating unapproved Icelandic TTS",()=>{
   const rounds=icelandicEndingDraftRounds();expect(rounds).toHaveLength(21);
   rounds.forEach((r,i)=>{expect(r[0]).toContain(source.tasks[i].cue);
     expect(r[1]).toBe(source.tasks[i].answer);
     expect(r[2]).toHaveLength(3);expect(r[2].filter(x=>x===r[1])).toHaveLength(1);
     expect(r[3]?.stage).toBe("ending");
   });
   expect(source.openQA).toContain("real-is-IS-TTS");
   expect(source.openQA).toContain("physical-iPad");
 });
});
