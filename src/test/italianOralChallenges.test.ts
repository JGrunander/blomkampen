import {describe,it,expect} from "vitest";
import {createRequire} from "node:module";
const require=createRequire(import.meta.url);
const {load,auditItalianChallenges}=require("../../scripts/audit-italian-challenges.cjs");
const run=(d:any)=>auditItalianChallenges(d.onset,d.compounds,d.odd,d.rem);
describe("Bornholmslek It05 source-only challenges",()=>{
 it("checks 20 onset and 14 part-removal drafts",()=>expect(run(load())).toMatchObject({totalNewDrafts:34,playable:0}));
 it("rejects altered initial phonemes",()=>{const d=load();d.odd.tasks[0].oddSpokenInitial="p";expect(()=>run(d)).toThrow(/incorrect odd phoneme/);});
 it("rejects wrong spoken picture order",()=>{const d=load();d.odd.tasks[1].spokenReference="wrong";expect(()=>run(d)).toThrow(/spoken picture order/);});
 it("rejects an incorrect image",()=>{const d=load();d.odd.tasks[0].pictures[0].picture="X";expect(()=>run(d)).toThrow(/picture word order/);});
 it("rejects wrong remainder",()=>{const d=load();d.rem.tasks[0].remainingWord="mano";expect(()=>run(d)).toThrow(/wrong compound source split/);});
 it("rejects ambiguous visual choices",()=>{const d=load();d.rem.tasks[0].pictures[1].visualBrief=d.rem.tasks[0].pictures[0].visualBrief;expect(()=>run(d)).toThrow(/ambiguous visual briefs/);});
 it("rejects unauthorized audio approval",()=>{const d=load();d.rem.tasks[0].voiceAccepted=true;expect(()=>run(d)).toThrow(/false accepted removal/);});
});
