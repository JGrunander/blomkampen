import {describe,it,expect} from "vitest";
import {createRequire} from "node:module";
const require=createRequire(import.meta.url);
const {load,auditItalianCrossBankPictures}=require("../../scripts/audit-italian-crossbank-pictures.cjs");
const clone=()=>JSON.parse(JSON.stringify(load()));
const run=(banks:unknown[])=>auditItalianCrossBankPictures(banks);

describe("It19 – Italian picture source drift across four unapproved oral banks",()=>{
  it("checks all 82 distinct source questions and 47 editorial concepts",()=>{
    expect(run(load())).toMatchObject({draftTasksInspected:82,distinctPictureConcepts:47,
      playableBaseTasks:0,byMoment:{onset:20,oddOnset:20,rhyme:18,ending:24}});
  });
  it("protects generic fiore from sunflower-specific imagery",()=>{
    const banks=clone();banks[0].soundGroups.find((g:any)=>g.initial==="f")
      .words.find((w:any)=>w.word==="fiore").picture="🌻";
    expect(()=>run(banks)).toThrow(/cross-bank picture drift|picture semantics/);
  });
  it("rejects out-of-sync labels in odd-onset picture cards",()=>{
    const banks=clone();banks[1].tasks[0].pictures[0].picture="🎲";
    expect(()=>run(banks)).toThrow(/odd-onset picture mismatch/);
  });
  it("rejects a false sound/picture acceptance",()=>{
    const banks=clone();banks[1].tasks[0].playable=true;
    expect(()=>run(banks)).toThrow(/prematurely accepted/);
  });
  it("rejects wrong spoken first-phoneme families",()=>{
    const banks=clone();banks[1].tasks[0].oddSpokenInitial="p";
    expect(()=>run(banks)).toThrow(/odd-onset source family/);
  });
  it("rejects wrong rhyme family",()=>{
    const banks=clone();banks[2].tasks[0].cue="leone";
    expect(()=>run(banks)).toThrow(/rhyme source family/);
  });
  it("rejects wrong ending-family cue",()=>{
    const banks=clone();banks[3].tasks[0].cue="pane";
    expect(()=>run(banks)).toThrow(/ending source family/);
  });
});
