import {describe,it,expect} from "vitest";
import {execFileSync} from "node:child_process";
import {createRequire} from "node:module";
const require=createRequire(import.meta.url);
const {load,auditIcelandicSource}=require("../../scripts/audit-icelandic-source.cjs") as {
  load:()=>unknown[];
  auditIcelandicSource:(data:unknown[])=>{checks:number;draftTotal:number;uniquePicturedWords:number;playableBaseTasks:number;semanticAliasFamilies:number;allowedAliasPairs:number};
};
describe("Is07 Icelandic cross-moment source integrity – not playable",()=>{
  it("audits all 163 authoring-only tasks across six moments",()=>{
    const summary=auditIcelandicSource(load());
    expect(summary.draftTotal).toBe(163);
    expect(summary.playableBaseTasks).toBe(0);
    expect(summary.uniquePicturedWords).toBeGreaterThan(50);
    expect(summary.checks).toBeGreaterThan(300);
  });
  it("runs the same checks in a dependency-free Node process",()=>{
    const result=JSON.parse(execFileSync(process.execPath,["scripts/audit-icelandic-source.cjs"],{encoding:"utf8"}));
    expect(result.failedChecks).toBe(0);
    expect(result.draftTotal).toBe(163);
  });
  it("rejects a contradictory Matur photo before any locale activation",()=>{
    const bank=structuredClone(load());
    const blend=(bank[2] as {items:{word:string;picture:string}[]});
    const meal=blend.items.find(x=>x.word==="matur");
    expect(meal).toBeDefined();expect(meal!.picture).not.toBe("🚗");meal!.picture="🚗";
    expect(()=>auditIcelandicSource(bank)).toThrow(/cross-moment image mismatch matur/);
  });
  it("Is08 rejects sharing a pictogram across unrelated Icelandic lexemes",()=>{
    const bank=structuredClone(load()) as any[];
    bank[1].soundGroups.flatMap((g:any)=>g.words).find((x:any)=>x.word==="saga").picture="📖";
    expect(()=>auditIcelandicSource(bank)).toThrow(/cross-lexeme pictogram ambiguity/);
  });
  it("Is08 safeguards three definite/indefinite noun pictogram aliases",()=>{
    const summary=auditIcelandicSource(load());
    expect(summary.semanticAliasFamilies).toBe(3);
    expect(summary.allowedAliasPairs).toBe(3);
    const bank=structuredClone(load()) as any[];
    bank[0].pictureAliasFamilies.pop();
    expect(()=>auditIcelandicSource(bank)).toThrow(/missing Icelandic semantic alias policy/);
  });
});
