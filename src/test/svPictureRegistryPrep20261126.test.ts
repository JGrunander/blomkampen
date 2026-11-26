// Run on a candidate containing exact #375 code; pending banks are never loaded in production.
import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { readApprovedSoundPlayBanks } from "../content/soundPlayBankRegistry";
import { playableSoundRounds } from "../content/playableSoundRounds";
import { createSoundPlayDeck } from "../content/soundRoundQueue";
import { questionForSoundRound } from "../content/soundPlayQuestionCopy";
import { languageOptions } from "../content/languages";
const fixtures=vi.hoisted(()=>({paths:["src/content/soundPlay/pending-review/sv-rhyme-registry-prep-20261126.json","src/content/soundPlay/pending-review/sv-ending-registry-prep-20261126.json","src/content/soundPlay/pending-review/sv-oddOnset-registry-prep-20261126.json"]}));
vi.mock("../content/approvedSoundPlayBanks",async()=>{
 const {readFileSync}=await import("node:fs");
 const {readApprovedSoundPlayBanks}=await import("../content/soundPlayBankRegistry");
 const files=Object.fromEntries(fixtures.paths.map(p=>[p,{...JSON.parse(readFileSync(p,"utf8")),status:"approved"}]));
 return {approvedSoundPlayBankEntries:readApprovedSoundPlayBanks(files,()=>false)};
});
describe("pending Swedish picture banks, simulated approved in tests only",()=>{
 const banks=fixtures.paths.map(p=>JSON.parse(readFileSync(p,"utf8")));
 it("rejects pending data in the production registry",()=>{for(const b of banks)expect(()=>readApprovedSoundPlayBanks({candidate:b},()=>false)).toThrow(/approved status/);});
 it("each ID reaches direct, all and course once with intact answer and options",()=>{
  for(const b of banks)for(const mode of [b.mode,"all","course"] as const){
   const deck=createSoundPlayDeck(playableSoundRounds("sv",mode),mode,()=>0.41);
   const rounds=new Map(deck.map(r=>[r[3]?.oralTaskId,r]));
   for(const t of b.tasks){const r=rounds.get(t.id);expect(r,t.id).toBeDefined();expect(r?.[1]).toBe(t.answer);expect([...r![2]].sort()).toEqual([...t.options].sort());
    expect(deck.filter(x=>x[3]?.oralTaskId===t.id)).toHaveLength(1);
    if(b.mode==="rhyme"||b.mode==="ending"){expect(r?.[3]?.oralPrompt).toBe(t.spokenPrompt);expect(questionForSoundRound("sv",r!,mode)).not.toContain(t.spokenPrompt);}
   }
  }
 });
 it("no imported ID in another language or separate memory",()=>{
 const ids=new Set(banks.flatMap(b=>b.tasks.map((t:{id:string})=>t.id)));
 for(const {code} of languageOptions.filter(x=>x.code!=="sv"))expect(playableSoundRounds(code,"all").some(r=>ids.has(r[3]?.oralTaskId))).toBe(false);
 expect(playableSoundRounds("sv","memory").some(r=>ids.has(r[3]?.oralTaskId))).toBe(false);
 });
});
