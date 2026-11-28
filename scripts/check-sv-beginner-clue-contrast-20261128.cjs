// Pending-only semantic review coverage; not a language-acceptance test.
const fs=require("node:fs");const {execFileSync}=require("node:child_process");
const m=JSON.parse(fs.readFileSync("docs/content-review/sound-play-pending/sv-beginner-clue-contrast-20261128.json","utf8"));
const actual=execFileSync("git",["rev-parse",m.sourceCommit+":"+m.sourcePath],{encoding:"utf8"}).trim();
if(actual!==m.sourceBlob)throw Error("Source blob mismatch");
const prev=JSON.parse(execFileSync("git",["show",m.sourceCommit+":"+m.sourcePath],{encoding:"utf8"}));
function check(m,prev) {
let assertions=0;const ok=(b,msg)=>{assertions++;if(!b)throw Error(msg)};
ok(m.scope==="pending-only"&&!m.playable&&!m.languageApproved&&!m.nativeSpeechApproved,"pending only");
const src=prev.structuralReview.otherKnownTargetsWithSameAvailableKeys;
const all=[...prev.medium,...prev.hard];ok(m.rows.length===60&&src.length===60,"coverage");
ok(new Set(m.rows.map(r=>r.word)).size===60,"unique targets");
for(const r of m.rows){const origin=src.find(x=>x.word===r.word), row=all.find(x=>x.word===r.word);ok(!!origin&&!!row,"source target");ok(JSON.stringify(r.competitors)===JSON.stringify(origin.others),"competitor mismatch "+r.word);ok(r.clue===row.proposal.clue,"original clue mismatch");ok(r.status==="pending"&&typeof r.requiresFocusedSpeechOrChildReview==="boolean","status");ok(typeof r.reason==="string"&&r.reason.length>15,"missing rationale");ok(typeof r.candidateClue==="string"&&r.candidateClue.length>12,"candidate clue");ok(!r.candidateClue.toLocaleUpperCase("sv").split(/[^\p{L}]+/u).includes(r.word),"answer leak "+r.word);const keys=new Set([...row.proposal.word,...row.proposal.keys]);ok(r.competitors.every(w=>w!==r.word&&[...w].every(k=>keys.has(k))),"key overlap");}
return {assertions,reviewed:m.rows.length,competitorPairs:m.rows.reduce((s,r)=>s+r.competitors.length,0),changedClues:m.rows.filter(r=>r.clue!==r.candidateClue).length,focusedSpeechOrChildReview:m.rows.filter(r=>r.requiresFocusedSpeechOrChildReview).length};
}
console.log(JSON.stringify(check(m,prev),null,2));
