import {describe,it,expect} from "vitest";
import {createRequire} from "node:module";
const require=createRequire(import.meta.url);
const {auditItalianOralSource,load}=require("../../scripts/audit-italian-oral-source.cjs");
describe("It01 – Bornholmslek Italian oral sources remain explicitly unapproved",()=>{
  const data=load();
  it("retains 94 individual source questions and explicit Italian word/syllable totals",()=>expect(auditItalianOralSource(data)).toMatchObject({sourceTasks:94,sentenceTasks:36,syllableTasks:58,acceptedTasks:0,newPlayableBaseTasks:0}));
  it("rejects false Italian spoken-word counts",()=>{const q=structuredClone(data);q.sentences[0].count=3;expect(()=>auditItalianOralSource(q)).toThrow(/explicit spoken-word count/);});
  it("rejects silent changes to consonant-length syllable division",()=>{const q=structuredClone(data);const row=q.syllables.find((x:any)=>x.word==="gatto");row.segments=["ga","tto"];expect(()=>auditItalianOralSource(q)).toThrow(/geminate\/digraph reference/);});
  it("rejects unapproved runtime activation",()=>{const q=structuredClone(data);q.activeInGame=true;expect(()=>auditItalianOralSource(q)).toThrow(/draft must not be playable/);});
  it("rejects fabricated acceptance without separate observation",()=>{const q=structuredClone(data);q.syllables[0].acceptance.actualTTSListening=true;expect(()=>auditItalianOralSource(q)).toThrow(/unreviewed item must not claim acceptance/);});
  it("requires distinct hand-authored task identities",()=>{const q=structuredClone(data);q.sentences[1].id=q.sentences[0].id;expect(()=>auditItalianOralSource(q)).toThrow(/sentence ID/);});
});
