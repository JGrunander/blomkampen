import {describe,it,expect} from "vitest";
import {createRequire} from "node:module";
const require=createRequire(import.meta.url);
const {load,auditItalianIt04}=require("../../scripts/audit-italian-it04.cjs");
describe("It04 – Italian compounds and geminate contrasts remain drafts",()=>{
 const original=load();
 it("keeps 18 compound base tasks and 10 contrast pair bases separate from 20 direction variants",()=>expect(auditItalianIt04(original)).toMatchObject({compoundDraftBaseTasks:18,lengthContrastPairs:10,lengthDirectionVariants:20,newDraftBaseTasks:28,totalItalianDraftBaseTasks:211,playableBaseTasks:0}));
 it("rejects unreviewed alternative segmentation",()=>{const d=structuredClone(original);d.compounds.tasks[0].spokenParts=["a","priscatole"];expect(()=>auditItalianIt04(d)).toThrow(/compound constituent mismatch/);});
 it("rejects repeated distractors",()=>{const d=structuredClone(original);d.compounds.tasks[0].distractors=["cavatappi","cavatappi"];expect(()=>auditItalianIt04(d)).toThrow(/compound distractor/);});
 it("rejects unlicensed picture activation",()=>{const d=structuredClone(original);d.compounds.tasks[0].pictureRightsApproved=true;expect(()=>auditItalianIt04(d)).toThrow(/compound accidentally activated/);});
 it("rejects contrast wrong-answer mapping",()=>{const d=structuredClone(original);d.contrasts.pairs[0].variants[1].correctAnswer="pala";expect(()=>auditItalianIt04(d)).toThrow(/long contrast direction/);});
 it("rejects unapproved contrast activation",()=>{const d=structuredClone(original);d.contrasts.pairs[0].playable=true;expect(()=>auditItalianIt04(d)).toThrow(/contrast accidentally activated/);});
 it("rejects duplicate contrast word endpoints",()=>{const d=structuredClone(original);d.contrasts.pairs[1].long="palla";expect(()=>auditItalianIt04(d)).toThrow(/contrast endpoint reused/);});
 it("rejects repeated compound words",()=>{const d=structuredClone(original);d.compounds.tasks[2].answer="apriscatole";expect(()=>auditItalianIt04(d)).toThrow(/duplicate compound answer/);});
});
