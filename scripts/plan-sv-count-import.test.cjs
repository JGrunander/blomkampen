"use strict";
const assert=require("node:assert/strict"),test=require("node:test"),fs=require("node:fs"),path=require("node:path");
const {planSwedishCountImport}=require("./plan-sv-count-import.cjs");
const read=p=>fs.readFileSync(path.resolve(__dirname,"..",p),"utf8");
const sourcePath="src/content/soundPlay/sv-oral-20261119-111-draft.json";
const data=JSON.parse(read(sourcePath));
const approved=({id,spokenText,correctCount,spokenUnits})=>({id,spokenText,correctCount,spokenUnits});
const input={core:read("src/content/swedishListeningPath.ts"),expansion:read("src/content/swedishListeningExpansion20261112.ts"),segments:read("src/content/soundTapSegments.ts"),documents:[{path:sourcePath,data}],approvals:data.sentence.slice(0,5).map(approved)};
test("the five published-source candidates from #427 are idempotent",()=>{const p=planSwedishCountImport(input);assert.equal(p.rows.length,5);assert.ok(p.rows.every(r=>r.status==="already-present"&&r.id===r.existingId));assert.equal(p.rejected.length,0);assert.deepEqual(p.before,p.after);assert.equal(p.nextExpansion,input.expansion);});
test("both supported modes map reviewed source units and preserve every old tuple, then reapply idempotently",()=>{const approvals=[data.sentence[5],data.syllables[0]].map(approved);const p=planSwedishCountImport({...input,approvals});assert.equal(p.rejected.length,0);assert.deepEqual(p.after,{sentence:p.before.sentence+p.additions.sentence.length,syllables:p.before.syllables+p.additions.syllables.length});const second=planSwedishCountImport({...input,approvals,expansion:p.nextExpansion});assert.equal(second.rejected.length,0);assert.ok(second.rows.every(r=>r.status==="already-present"));assert.equal(second.nextExpansion,p.nextExpansion);});
test("stale review, duplicate source and duplicate approval rejected",()=>{const a=approved(data.sentence[5]);for(const [patch,reason] of [[{approvals:[{...a,correctCount:9}]},"review snapshot does not match source"],[{approvals:[a,a]},"duplicate approval ID"],[{approvals:[a],documents:[...input.documents,...input.documents]},"duplicate source ID"]]){const p=planSwedishCountImport({...input,...patch});assert.equal(p.rejected[0].reason,reason);assert.equal(p.nextExpansion,input.expansion);}});
test("bad explicit count and duplicate selected target are isolated",()=>{const row=data.sentence[5],a=approved(row);const broken=planSwedishCountImport({...input,approvals:[a],documents:[{path:"fixture",data:{sentence:[{...row,correctCount:99}]}}]});assert.equal(broken.rejected[0].reason,"invalid explicit spoken units or count");const dupe={...row,id:"soundplay.sv.sentence.candidate.999"};const p=planSwedishCountImport({...input,approvals:[a,approved(dupe)],documents:[{path:"fixture",data:{sentence:[row,dupe]}}]});assert.equal(p.rejected.length,1);assert.match(p.rejected[0].reason,/duplicate target|existing target/);});

test("stable source IDs cannot be repurposed after import, including the five #427 pilot IDs",()=>{
 const row=data.sentence[5],a=approved(row);
 const p=planSwedishCountImport({...input,approvals:[a]});
 const changed={...row,spokenText:"En liten ko råmar",correctCount:4,spokenUnits:["En","liten","ko","råmar"]};
 for(const [id,expansion] of [[row.id,p.nextExpansion],[data.sentence[0].id,input.expansion]]){
  const edited={...changed,id};
  const retry=planSwedishCountImport({...input,expansion,documents:[{path:"changed",data:{sentence:[edited]}}],approvals:[approved(edited)]});
  assert.equal(retry.rejected[0].reason,"source ID already assigned to different active target");
  assert.equal(retry.nextExpansion,expansion);
 }
});
test("source ID must be a safe stable identifier",()=>{
 const row={...data.sentence[5],id:"soundplay.sv.sentence.candidate.999\n  // invalid"};
 const p=planSwedishCountImport({...input,documents:[{path:"fixture",data:{sentence:[row]}}],approvals:[approved(row)]});
 assert.equal(p.rejected[0].reason,"language/mode/ID mismatch");assert.equal(p.nextExpansion,input.expansion);
});

test("duplicate selected targets are rejected even when the first row is already active",()=>{
 const row=data.sentence[0],alias={...row,id:"soundplay.sv.sentence.candidate.999"};
 const p=planSwedishCountImport({...input,approvals:[row,alias].map(approved),documents:[{path:"fixture",data:{sentence:[row,alias]}}]});
 assert.equal(p.rejected.length,1);assert.equal(p.rejected[0].reason,"duplicate target within selected block");assert.equal(p.nextExpansion,input.expansion);
});
