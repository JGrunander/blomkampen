import {describe,expect,it} from "vitest";
import {icelandicRhymeSourceDraft,icelandicRhymeDraftRounds} from "../content/icelandicRhymeDraft";
describe("Icelandic rhyme source only – no active locale",()=>{
 const source=icelandicRhymeSourceDraft;
 const lookup=new Map(source.groups.flatMap(group=>group.items.map(item=>[item.word,{...item,rime:group.rime}] as const)));
 it("keeps 14 distinct real targets in 5 author-defined rhyme families",()=>{
   expect(source.language).toBe("is");
   expect(source.status).toBe("source-draft-not-playable");
   expect(source.groups).toHaveLength(5);
   expect(source.tasks).toHaveLength(14);
   expect(lookup.size).toBe(14);
   expect(new Set(source.tasks.map(t=>t.answer)).size).toBe(14);
   expect(new Set([...lookup.values()].map(w=>w.picture)).size).toBe(14);
   for(const group of source.groups)for(const w of group.items)expect(w.word.endsWith(group.writtenEnding)).toBe(true);
 });
 it("requires a distinct same-rhyme cue, distinct non-rhyming errors and images",()=>{
   for(const task of source.tasks){
     expect(task.cue).not.toBe(task.answer);
     expect(lookup.get(task.cue)?.rime).toBe(task.rime);
     expect(lookup.get(task.answer)?.rime).toBe(task.rime);
     expect(task.distractors).toHaveLength(2);
     expect(new Set([task.answer,...task.distractors]).size).toBe(3);
     for(const other of task.distractors){expect(lookup.get(other)).toBeDefined();expect(lookup.get(other)?.rime).not.toBe(task.rime);}
     expect(lookup.get(task.distractors[0])?.rime).not.toBe(lookup.get(task.distractors[1])?.rime);
     expect(new Set([task.answer,...task.distractors].map(w=>lookup.get(w)?.picture)).size).toBe(3);
   }
 });
 it("produces 14 structured proposals without claiming acceptance",()=>{
   const rounds=icelandicRhymeDraftRounds();expect(rounds).toHaveLength(14);
   rounds.forEach((r,i)=>{
     expect(r[0]).toContain(source.tasks[i].cue);expect(r[1]).toBe(source.tasks[i].answer);
     expect(r[2]).toHaveLength(3);expect(r[2].filter(w=>w===r[1])).toHaveLength(1);
     expect(r[3]?.stage).toBe("rhyme");
   });
   expect(source.openQA).toContain("real-is-IS-TTS-listening");
   expect(source.openQA).toContain("physical-iPad");
 });
});
