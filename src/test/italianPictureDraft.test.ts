import {describe,it,expect} from "vitest";
import {createRequire} from "node:module";
const require=createRequire(import.meta.url);
const {load,auditItalianPictures}=require("../../scripts/audit-italian-picture-source.cjs");
describe("It02 – Italian picture/sound draft correctness and activation safety",()=>{
 const original=load();
 it("checks 20 distinct onset and 18 distinct rhyme source tasks",()=>expect(auditItalianPictures(original)).toMatchObject({sourceTasks:38,onsetBaseDrafts:20,rhymeBaseDrafts:18,newPlayableBaseTasks:0}));
 it("rejects false first-sound alternatives",()=>{const bank=structuredClone(original);bank[0].tasks[0].distractors[0]="mano";expect(()=>auditItalianPictures(bank)).toThrow(/phonologically ambiguous distractor/);});
 it("rejects unapproved audio activation",()=>{const bank=structuredClone(original);bank[1].tasks[0].voiceApproved=true;expect(()=>auditItalianPictures(bank)).toThrow(/accidentally activated/);});
 it("rejects indistinct picture answers",()=>{const bank=structuredClone(original);bank[0].soundGroups[0].words[1].picture="🍎";expect(()=>auditItalianPictures(bank)).toThrow(/ambiguous shared image/);});
 it("rejects mismatched cross-moment pictures",()=>{const bank=structuredClone(original);bank[1].groups[4].items[1].picture="🥖";expect(()=>auditItalianPictures(bank)).toThrow(/cross-moment lexical picture mismatch/);});
 it("rejects invented rhyme-class cue",()=>{const bank=structuredClone(original);bank[1].tasks[0].cue="leone";expect(()=>auditItalianPictures(bank)).toThrow(/wrong cue\/answer phonology class/);});
});
