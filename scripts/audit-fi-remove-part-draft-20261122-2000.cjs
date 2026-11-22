#!/usr/bin/env node
// Run from repository root: node scripts/audit-fi-remove-part-draft-20261122-2000.cjs
// Does not import or activate draft content.
const fs=require('node:fs'), assert=require('node:assert/strict'), path=require('node:path');
const root=process.cwd();
const data=JSON.parse(fs.readFileSync(path.join(root,'src/content/soundPlay/fi-remove-part-44-draft-20261122-2000.json'),'utf8'));
const pics=JSON.parse(fs.readFileSync(path.join(root,'src/content/soundPlay/fi.json'),'utf8'));
const baseline=fs.readFileSync(path.join(root,'src/content/finnishOralChallenges.ts'),'utf8');
const found=baseline.match(/const removalRows=\\[(.*?)\\] as const;/s);
assert.ok(found,'Baseline removalRows missing; inspect changed source');
const old=[...found[1].matchAll(/\\["([^"]+)",/g)].map(m=>m[1]);
assert.equal(data.schema,'blomkampen.sound-play.source-candidates.v1');
assert.equal(data.status,'unintegrated-source-draft');
assert.equal(data.runtimeImported,false);
assert.equal(data.tasks.length,44);
const ids=new Set(), compounds=new Set(), positions=[0,0,0];let n=4;
for(const t of data.tasks){
 assert.ok(t.id&&!ids.has(t.id));ids.add(t.id);n++;
 assert.ok(!compounds.has(t.compoundWord)&&!old.includes(t.compoundWord));compounds.add(t.compoundWord);n++;
 assert.ok(t.compoundWord===t.removedPart+t.answer||t.compoundWord===t.answer+t.removedPart);n++;
 assert.equal(t.removalPosition,t.compoundWord.startsWith(t.removedPart)?'start':'end');n++;
 assert.equal(t.choices.length,3);assert.equal(new Set(t.choices).size,3);assert.ok(t.choices.includes(t.answer));n+=3;
 assert.ok(t.choices.every(k=>typeof pics[k]==='string'&&pics[k].length>0));n++;
 assert.equal(new Set(t.choices.map(k=>pics[k].replace(/\\uFE0F/g,''))).size,3);n++;
 assert.deepEqual(t.choicePictures,t.choices.map(k=>pics[k]));n++;
 assert.ok(t.spokenPrompt.includes(t.compoundWord)&&t.spokenPrompt.includes(t.removedPart));n++;
 assert.ok(t.answerExplanation.includes(t.answer)&&t.answerExplanation.includes(t.compoundWord));n++;
 assert.equal(t.playable,false);assert.equal(t.editorialStatus,'source-candidate');n+=2;
 positions[t.choices.indexOf(t.answer)]++;
}
assert.deepEqual(positions,[15,15,14]);n++;
console.log('PASS fi-FI remove-part draft',data.tasks.length,'rows',n,'assertion sites','answer placement',positions.join('/'));
