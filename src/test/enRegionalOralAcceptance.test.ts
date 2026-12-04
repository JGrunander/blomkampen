import {describe,it,expect} from "vitest";
import {createRequire} from "node:module";
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
const require=createRequire(import.meta.url);
const {audit,sourceBlobSha}=require("../../scripts/audit-en-ca-au-oral-acceptance.cjs");
const source=readFileSync(resolve(process.cwd(),"src/content/englishOralChallenges.ts"),"utf8");
const load=(loc:string)=>JSON.parse(readFileSync(resolve(process.cwd(),`docs/content-review/${loc}-oral-review-2026-11-15.json`),"utf8"));
describe("English Canadian/Australian oral challenge source-only review",()=>{
 for(const loc of ["en-ca","en-au"]){
  it(`${loc}: validates 34 inherited source tasks and six open checks each`,()=>{const result=audit(load(loc),source);expect(result.sourceBaseTasks).toBe(34);expect(result.accepted).toBe(0)});
  it(`${loc}: rejects an invented voice approval`,()=>{const m=load(loc);m.tasks[0].assessment.realVoiceListened=true;expect(()=>audit(m,source)).toThrow()});
  it(`${loc}: rejects an incorrect visual answer`,()=>{const m=load(loc);m.tasks[16].pictures[0]="not-a-real-source-word";expect(()=>audit(m,source)).toThrow()});
 }
});

describe("Australian oral proposals are source-only and not activated",()=>{
 it("preserves 34 inherited identities with exactly two locally corrected drafts",()=>{
  const m=load("en-au"),r=m.tasks.filter((t:{regionalProposal?:unknown})=>!!t.regionalProposal);
  expect(r.map((t:{id:string})=>t.id)).toEqual(["en-AU-remove-part-008","en-AU-remove-part-012"]);
  expect(r.map((t:{compoundWord:string})=>t.compoundWord)).toEqual(["sandcastle","treehouse"]);
  expect(r.every((t:{assessment:Record<string,boolean>,playable:boolean})=>!t.playable&&Object.values(t.assessment).every(x=>x===false))).toBe(true);
  expect(audit(m,source).accepted).toBe(0);
 });
 it("rejects changes to the reviewed Australian mapping",()=>{
  const m=load("en-au");m.tasks.find((t:{id:string})=>t.id==="en-AU-remove-part-008").compoundWord="football";
  expect(()=>audit(m,source)).toThrow();
 });
 it("validates transparent Australian treehouse with three distinct picture words",()=>{
  const m=load("en-au");
  const candidate=m.tasks.find((t:{id:string})=>t.id==="en-AU-remove-part-012");
  expect(candidate.removedPart+candidate.answer).toBe("treehouse");
  expect(candidate.pictures).toEqual(["house","bed","fish"]);
  expect(candidate.assessment.phonologyAccepted).toBe(false);
  expect(candidate.assessment.childPictureAccepted).toBe(false);
  expect(audit(m,source).accepted).toBe(0);
 });
 it("rejects a changed interior rather than whole-edge word deletion",()=>{
  const m=load("en-au");
  m.tasks.find((t:{id:string})=>t.id==="en-AU-remove-part-012").compoundWord="treeXhouse";
  expect(()=>audit(m,source)).toThrow();
 });
 it("rejects fake acceptance and undefined image",()=>{
  const m=load("en-au");m.tasks.find((t:{id:string})=>t.id==="en-AU-remove-part-012").regionalProposal.status="accepted";
  expect(()=>audit(m,source)).toThrow();
  const x=load("en-au");x.tasks.find((t:{id:string})=>t.id==="en-AU-remove-part-008").pictures[0]="no-icon";
  expect(()=>audit(x,source)).toThrow();
 });
});

describe("Written first-sound groups and source picture alignment",()=>{
 const {rows,assertReviewedOnsetSounds}=require("../../scripts/audit-en-ca-au-oral-acceptance.cjs");
 it("cross-checks 16 oral contrasts against a separate lexical onset inventory",()=>{
  expect(assertReviewedOnsetSounds(rows(source,"onsetRows"))).toBe(80);
 });
 it("rejects a jointly falsified source/ledger sound-group label",()=>{
  const wrong=source.replace('["cat","cow","dog","/k/","/d/"]','["cat","cow","dog","/d/","/k/"]');
  const m=load("en-au");
  m.tasks[0].sharedInitial="/d/";m.tasks[0].oddInitial="/k/";
  m.englishSourceSha=sourceBlobSha(wrong);
  expect(()=>audit(m,wrong)).toThrow(/English oral onset group/);
 });
 it("rejects valid but mismatched sound-picture candidates",()=>{
  const m=load("en-au");
  m.tasks[0].pictures[0]="wolf"; // real image, but spoken word remains cat
  expect(()=>audit(m,source)).toThrow(/matching image/);
 });
});


describe("Regional oral source provenance",()=>{
 it("accepts the current Git-blob SHA in both review queues",()=>{
  for(const loc of ["en-ca","en-au"])expect(load(loc).englishSourceSha).toBe(sourceBlobSha(source));
 });
 it("refuses silently stale source provenance before any acceptances",()=>{
  const m=load("en-au");m.englishSourceSha="f58623423df2de2086c09e5f0a250007c98babf6";
  expect(()=>audit(m,source)).toThrow(/source blob SHA mismatch/);
 });
});
