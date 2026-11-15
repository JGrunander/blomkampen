import {describe,it,expect} from "vitest";
import {createRequire} from "node:module";
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
const require=createRequire(import.meta.url);
const {audit}=require("../../scripts/audit-en-ca-au-oral-acceptance.cjs");
const source=readFileSync(resolve(process.cwd(),"src/content/englishOralChallenges.ts"),"utf8");
const load=(loc:string)=>JSON.parse(readFileSync(resolve(process.cwd(),`docs/content-review/${loc}-oral-review-2026-11-15.json`),"utf8"));
describe("English Canadian/Australian oral challenge source-only review",()=>{
 for(const loc of ["en-ca","en-au"]){
  it(`${loc}: validates 34 inherited source tasks and six open checks each`,()=>{const result=audit(load(loc),source);expect(result.sourceBaseTasks).toBe(34);expect(result.accepted).toBe(0)});
  it(`${loc}: rejects an invented voice approval`,()=>{const m=load(loc);m.tasks[0].assessment.realVoiceListened=true;expect(()=>audit(m,source)).toThrow()});
  it(`${loc}: rejects an incorrect visual answer`,()=>{const m=load(loc);m.tasks[16].pictures[0]="not-a-real-source-word";expect(()=>audit(m,source)).toThrow()});
 }
});
