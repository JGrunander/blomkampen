import {createRequire} from "node:module";
import {describe,it,expect} from "vitest";
const require=createRequire(import.meta.url);
const {auditItalianEvidenceSource,loadItalianEvidenceSource}=require("../../scripts/audit-italian-evidence-source.cjs");
const run=(mutate?:(data:any)=>void)=>{
  const data=loadItalianEvidenceSource();
  mutate?.(data);
  return auditItalianEvidenceSource(data.queue,data.banks);
};
describe("It16 Bornholmslek: Italian source↔review evidence synchronization",()=>{
  it("matches all 245 source IDs, 151 picture choices, 94 counts and 1282 open gates",()=>{
    expect(run()).toMatchObject({sourceBaseTasks:245,pictureBaseTasks:151,
      countOnlyBaseTasks:94,challengeBaseTasks:34,evidenceOpen:1282,
      evidenceAccepted:0,playable:0});
  });
  it("rejects a stale spoken question",()=>expect(()=>run(d=>{
    d.queue.candidates[0].referenceCue="Gatto";
  })).toThrow(/stale referenceCue/));
  it("rejects a reordered answer picture",()=>expect(()=>run(d=>{
    d.queue.candidates.find((x:any)=>x.moment==="rhyme").optionWords.reverse();
  })).toThrow(/stale option/));
  it("rejects an invented voice approval",()=>expect(()=>run(d=>{
    d.queue.candidates.at(-1).gates.actualItITTTS.accepted=true;
  })).toThrow(/unverified evidence acceptance/));
  it("rejects fabricated picture rights evidence",()=>expect(()=>run(d=>{
    d.queue.candidates.at(-2).gates.pictureRights.evidence={by:"anonymous"};
  })).toThrow(/unverified evidence acceptance/));
  it("rejects early playable status",()=>expect(()=>run(d=>{
    d.queue.candidates[0].playable=true;
  })).toThrow(/prematurely playable/));
  it("keeps non-picture counting tasks free of picture approval",()=>expect(()=>run(d=>{
    d.queue.candidates[0].gates.childPictureMeaning={accepted:false,evidence:null};
  })).toThrow(/count-only picture gate/));
  it("rejects stale evidence counts",()=>expect(()=>run(d=>{
    d.queue.openEvidenceChecks=1281;
  })).toThrow(/open evidence count mismatch/));
  it("catches source answer changes even before a queue edit",()=>expect(()=>run(d=>{
    d.banks["odd-onset"].tasks[0].answer="pane";
  })).toThrow(/stale sourceAnswer/));
  it("rejects duplicate ledger IDs",()=>expect(()=>run(d=>{
    d.queue.candidates[1].id=d.queue.candidates[0].id;
  })).toThrow(/duplicate ledger ID/));
  it("keeps 20 Italian onset picture words aligned across both challenge banks",()=>{
    expect(run().byMoment.oddOnset).toBe(20);
  });
  it("rejects a rooster icon for pollo in the source group",()=>expect(()=>run(d=>{
    d.banks.onset.soundGroups.find((g:any)=>g.initial==="p").words.find((w:any)=>w.word==="pollo").picture="🐓";
  })).toThrow(/pollo shown as rooster/));
  it("rejects picture drift between Italian onset sources",()=>expect(()=>run(d=>{
    d.banks["odd-onset"].tasks.find((x:any)=>x.id==="it-odd-onset-007").pictures[0].picture="🐓";
  })).toThrow(/cross-bank picture drift/));
  it("rejects incorrect two-versus-one initial families",()=>expect(()=>run(d=>{
    d.banks["odd-onset"].tasks[0].sharedSpokenInitial="m";
  })).toThrow(/two shared initial families/));

  it("keeps all 14 remove-part image meanings cross-task stable",()=>{
    expect(run().byMoment.removePart).toBe(14);
  });
  it("rejects cardboard boxes in the apriscatole source image",()=>expect(()=>run(d=>{
    d.banks["remove-part"].tasks[0].pictures[0].visualBrief="Tre scatole di cartone chiuse";
  })).toThrow(/removePart visual brief drift|removePart scatole tin semantics/));
  it("rejects metal bottle caps rather than corks in cavatappi",()=>expect(()=>run(d=>{
    for(const t of d.banks["remove-part"].tasks)for(const p of t.pictures)
      if(p.word==="tappi")p.visualBrief="Tre capsule metalliche per bottiglia";
  })).toThrow(/removePart tappi cork semantics/));
  it("rejects repeated-answer image brief drift",()=>expect(()=>run(d=>{
    d.banks["remove-part"].tasks[11].pictures[1].visualBrief="Tre scatole diverse per contenere piccoli oggetti";
  })).toThrow(/removePart visual brief drift/));
  it("rejects removal that does not leave the asserted answer",()=>expect(()=>run(d=>{
    d.banks["remove-part"].tasks[0].remainingWord="sapone";
  })).toThrow(/removePart component decomposition/));
});
