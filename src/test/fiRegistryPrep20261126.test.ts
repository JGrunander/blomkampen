// Run only with #375's registry; approved status is simulated exclusively in the test.
import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { readApprovedSoundPlayBanks } from "../content/soundPlayBankRegistry";
import { playableSoundRounds } from "../content/playableSoundRounds";
import { createSoundPlayDeck } from "../content/soundRoundQueue";
const fixtures=vi.hoisted(()=>({paths:["src/content/soundPlay/pending-review/fi-sentence-registry-prep-20261126.json","src/content/soundPlay/pending-review/fi-syllables-registry-prep-20261126.json","src/content/soundPlay/pending-review/fi-oddOnset-registry-prep-20261126.json","src/content/soundPlay/pending-review/fi-removePart-registry-prep-20261126.json"]}));
vi.mock("../content/approvedSoundPlayBanks",async()=>{
 const {readFileSync}=await import("node:fs");
 const {readApprovedSoundPlayBanks}=await import("../content/soundPlayBankRegistry");
 return {approvedSoundPlayBankEntries:readApprovedSoundPlayBanks(Object.fromEntries(fixtures.paths.map(p=>[p,{...JSON.parse(readFileSync(p,"utf8")),status:"approved"}])),()=>false)};
});
describe("Finnish pending registry prep",()=>{
 const banks=fixtures.paths.map(p=>JSON.parse(readFileSync(p,"utf8")));
 it("rejects pending banks",()=>{for(const b of banks)expect(()=>readApprovedSoundPlayBanks({pending:b},()=>false)).toThrow(/approved status/);});
 it("retains ID, answer, explicit units, choices and explanations in direct/all/course",()=>{
 for(const b of banks)for(const mode of [b.mode,"all","course"]){const deck=createSoundPlayDeck(playableSoundRounds("fi",mode),mode,()=>0.41);for(const t of b.tasks){const rows=deck.filter(r=>r[3]?.oralTaskId===t.id);expect(rows,t.id).toHaveLength(1);const r=rows[0];expect(r[1]).toBe(String(t.answer));if(t.answerUnits)expect(r[3]?.answerUnits).toEqual(t.answerUnits);if(t.options)expect([...r[2]].sort()).toEqual([...t.options].sort());if(t.answerExplanation)expect(r[3]?.answerExplanation).toBe(t.answerExplanation);}}
 });
 it("does not leak to Swedish, English or Finnish separate memory",()=>{const ids=new Set(banks.flatMap(b=>b.tasks.map((t:{id:string})=>t.id)));for(const [language,mode] of [["sv","all"],["en","all"],["fi","memory"]] as const)expect(playableSoundRounds(language,mode).some(r=>ids.has(r[3]?.oralTaskId))).toBe(false);});
});
