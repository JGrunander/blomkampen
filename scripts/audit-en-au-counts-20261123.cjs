// en-AU content-only audit. This code is authored, NOT executed by this run.
const fs=require('node:fs');const path=require('node:path');const assert=require('node:assert/strict');
const p=path.resolve(__dirname,'../src/content/soundPlay/en-AU-counts-source-draft-20261123.json');
const source=JSON.parse(fs.readFileSync(p,'utf8'));
const old=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../src/content/englishListeningPath.json'),'utf8'));
const extra=fs.readFileSync(path.resolve(__dirname,'../src/content/englishListeningExpansion20261112.ts'),'utf8');
const oldSentence=new Set(old.sentences.map(row=>row[0].toLowerCase()));
const oldSyllable=new Set(old.syllables.map(row=>row[0].toLowerCase()));
let checks=0;const verify=(condition,message)=>{checks++;assert.ok(condition,message);};
verify(source.status==='isolated-source-draft-not-playable'&&source.newPlayableTasks===0,'no active tasks');
verify(source.sentences.length===50&&source.syllables.length===41,'base source counts');
verify(new Set([...source.sentences,...source.syllables].map(x=>x.id)).size===91,'unique IDs');
for(const row of source.sentences){
verify(row.spokenTokens.join(' ')===row.spokenText,'spoken words '+row.id);
verify(row.spokenTokens.length===row.answer,'count '+row.id);
verify(!oldSentence.has(row.spokenText.toLowerCase()),'duplicate baseline '+row.id);
verify(!extra.includes(JSON.stringify(row.spokenText)),'duplicate expansion '+row.id);
verify(!row.playable&&!row.voiceAccepted,'not audio verified '+row.id);
}
for(const row of source.syllables){
verify(row.spokenSegments.join('')===row.spokenText,'segments '+row.id);
verify(row.spokenSegments.length===row.answer,'syllable count '+row.id);
verify(!oldSyllable.has(row.spokenText.toLowerCase()),'duplicate baseline '+row.id);
verify(!extra.includes(JSON.stringify(row.spokenText)),'duplicate expansion '+row.id);
verify(!row.playable&&!row.voiceAccepted&&!row.phonologyAccepted,'not audio verified '+row.id);
}
console.log(JSON.stringify({checks,wordCount:source.sentences.length,syllableCount:source.syllables.length,playable:0}));
