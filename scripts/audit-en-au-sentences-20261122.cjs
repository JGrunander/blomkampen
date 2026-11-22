#!/usr/bin/env node
// Source-only acceptance gate. Execute from repository root: node scripts/audit-en-au-sentences-20261122.cjs
const fs=require('node:fs'),assert=require('node:assert/strict');
const data=JSON.parse(fs.readFileSync('src/content/soundPlay/en-au-sentences-80-20261122-draft.json','utf8'));
const base=JSON.parse(fs.readFileSync('src/content/englishListeningPath.json','utf8'));
const extra=fs.readFileSync('src/content/englishListeningExpansion20261112.ts','utf8').toLowerCase();
const original=new Set(base.sentences.map(x=>x[0].toLowerCase().replace(/[.!?]$/,'')));
let checks=0;function ok(condition,why){checks++;assert.ok(condition,why);}
ok(data.status==='source-draft-not-playable'&&!data.activeInGame&&data.playableBaseTasks===0,'activation gate');
ok(data.sourceTasks.length===80,'80 source tasks');
const seen=new Set(),groupCounts=new Map([[3,0],[4,0],[5,0],[6,0]]);
for(const t of data.sourceTasks){
 ok(!seen.has(t.spokenText.toLowerCase()),'duplicate sentence '+t.id);seen.add(t.spokenText.toLowerCase());
 ok(t.spokenText===t.spokenWords.join(' ')+'.','explicit spoken tokens '+t.id);
 ok(t.answerCount===t.spokenWords.length&&groupCounts.has(t.answerCount),'explicit answer '+t.id);
 ok(t.spokenWords.every(w=>/^[A-Za-z]+$/.test(w)),'simple spoken boundaries '+t.id);
 ok(!original.has(t.spokenText.toLowerCase().slice(0,-1)),'existing base collision '+t.id);
 ok(!extra.includes('"'+t.spokenText.toLowerCase().slice(0,-1)+'"'),'existing expansion collision '+t.id);
 ok(!t.nativeAccentApproved&&!t.realTTSApproved&&!t.browserApproved&&!t.physicalIPadApproved,'false acceptance '+t.id);
 groupCounts.set(t.answerCount,groupCounts.get(t.answerCount)+1);
}
for(const [count,n] of groupCounts)ok(n===20,'20 at '+count+' words');
ok(data.counts.sourceDrafts===80&&data.counts.playable===0&&data.counts.variants===0,'honest counts');
console.log('PASS '+checks+' Node source assertions; 80 unactivated en-AU drafts; spoken/native/browser/iPad still OPEN.');
