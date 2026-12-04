import {createRequire} from "node:module";
import {describe,it,expect} from "vitest";
const require=createRequire(import.meta.url);
const {auditItalianDraftGates,loadItalianDraftBanks}=require("../../scripts/audit-italian-challenge-gates.cjs");
const run=(data?:any)=>auditItalianDraftGates(data??loadItalianDraftBanks());
describe("Bornholmslek Italian source activation gate",()=>{
 it("preserves 245 unapproved drafts and 34 separate challenge bases",()=>expect(run()).toMatchObject({sourceFiles:9,sourceBaseTasks:245,challengeBaseTasks:34,playableTasks:0}));
 it("rejects premature game activation",()=>{const d=loadItalianDraftBanks();d["it-remove-part-draft.json"].activeInGame=true;expect(()=>run(d)).toThrow(/accidentally activated/);});
 it("rejects an invented voice acceptance",()=>{const d=loadItalianDraftBanks();d["it-odd-onset-draft.json"].tasks[0].voiceAccepted=true;expect(()=>run(d)).toThrow(/Unauthorized voiceAccepted/);});
 it("rejects the wrong remainder",()=>{const d=loadItalianDraftBanks();d["it-remove-part-draft.json"].tasks[0].answer="mano";expect(()=>run(d)).toThrow(/Explanation missing answer|Remainder answer mismatch/);});
 it("rejects picture order differing from spoken order",()=>{const d=loadItalianDraftBanks();d["it-odd-onset-draft.json"].tasks[0].pictures.reverse();expect(()=>run(d)).toThrow(/Picture order mismatch/);});
 it("rejects indistinguishable picture briefs",()=>{const d=loadItalianDraftBanks();d["it-remove-part-draft.json"].tasks[0].pictures[1].visualBrief=d["it-remove-part-draft.json"].tasks[0].pictures[0].visualBrief;expect(()=>run(d)).toThrow(/Ambiguous picture briefs/);});
});
