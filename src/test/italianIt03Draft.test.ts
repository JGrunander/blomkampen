import {describe,it,expect} from "vitest";
import {createRequire} from "node:module";
const require=createRequire(import.meta.url);
const {load,auditItalianIt03}=require("../../scripts/audit-italian-it03.cjs");
describe("It03 – Italian final vowel and syllable blend draft safety",()=>{
 const original=load();
 it("audits 24 ending and 27 blend source tasks without activation",()=>expect(auditItalianIt03(original)).toMatchObject({endingDraftTasks:24,blendDraftTasks:27,newDraftBaseTasks:51,italianDraftBaseTasks:183,playableBaseTasks:0}));
 it("rejects wrong spoken final vowel cue",()=>{const d=structuredClone(original);d.ending.tasks[0].cue="libro";expect(()=>auditItalianIt03(d)).toThrow(/wrong cue\/final vowel/);});
 it("rejects ambiguous final vowel distractor",()=>{const d=structuredClone(original);d.ending.tasks[0].distractors[0]="luna";expect(()=>auditItalianIt03(d)).toThrow(/false ending distractor/);});
 it("rejects conflicting pictures across Italian moments",()=>{const d=structuredClone(original);d.ending.finalSoundGroups[0].words[0].picture="🎂";expect(()=>auditItalianIt03(d)).toThrow(/picture mismatch/);});
 it("rejects altered authored spoken syllables",()=>{const d=structuredClone(original);d.blend.tasks[0].spokenSegments=["c","asa"];expect(()=>auditItalianIt03(d)).toThrow(/spoken syllable mismatch/);});
 it("rejects ambiguous different-word pictures",()=>{const d=structuredClone(original);d.blend.pictureWords[0].picture="🌙";expect(()=>auditItalianIt03(d)).toThrow(/picture mismatch/);});
 it("rejects unapproved task activation",()=>{const d=structuredClone(original);d.blend.tasks[0].playable=true;expect(()=>auditItalianIt03(d)).toThrow(/blend unapproved activation/);});
 it("rejects duplicate blend word",()=>{const d=structuredClone(original);d.blend.tasks[1].answer=d.blend.tasks[0].answer;expect(()=>auditItalianIt03(d)).toThrow(/duplicate or unknown blend word/);});
 it("rejects unknown distractor",()=>{const d=structuredClone(original);d.blend.tasks[2].distractors[0]="inexistent";expect(()=>auditItalianIt03(d)).toThrow(/blend unknown distractor/);});
});
