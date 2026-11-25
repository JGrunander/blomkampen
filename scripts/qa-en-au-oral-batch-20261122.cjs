#!/usr/bin/env node
'use strict';
// Source-only QA. Passing this test never makes a draft playable.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {test} = require('node:test');
const root = path.resolve(__dirname, '..');
const file = path.join(root,'src/content/soundPlay/en-AU-oral-count-syllables-20261122-draft.json');
const bank = JSON.parse(fs.readFileSync(file,'utf8'));
const english = JSON.parse(fs.readFileSync(path.join(root,'src/content/englishListeningPath.json'),'utf8'));
const ext = fs.readFileSync(path.join(root,'src/content/englishListeningExpansion20261112.ts'),'utf8');
const normalize = s => s.normalize('NFC').trim().toLowerCase().replace(/\s+/gu,' ');
function validate(data){
 const errors=[], ids=new Set(), targets=new Set();
 const rows=[...data.sentence,...data.syllables];
 for(const row of rows){
  if(ids.has(row.id)) errors.push('repeated id '+row.id);
  ids.add(row.id);
  const targetKey=row.variant+'|'+normalize(row.spokenText);
  if(targets.has(targetKey))errors.push('repeated spoken target '+row.id);
  targets.add(targetKey);
  if(row.language!=='en-AU')errors.push('wrong locale '+row.id);
  if(!['sentence','syllables'].includes(row.variant))errors.push('wrong variant '+row.id);
  if(!Array.isArray(row.spokenUnits)||row.correctCount!==row.spokenUnits.length)
   errors.push('wrong unit count '+row.id);
  if(row.spokenUnits.join(row.variant==='sentence'?' ':'')!==row.spokenText)
   errors.push('wrong spoken boundary '+row.id);
  if(row.playable!==false || row.actualAudioVerified!==false || row.nativeSpeechApproved!==false)
   errors.push('unaccepted item exposed '+row.id);
 }
 return errors;
}
test('all drafts are distinct, internally consistent and explicitly unactivated',()=>{
 assert.equal(bank.sentence.length,73);
 assert.equal(bank.syllables.length,34);
 assert.deepEqual(validate(bank),[]);
});
test('no exact candidate overlaps the existing English sentence or syllable sources',()=>{
 const originalS=new Set(english.sentences.map(([s])=>normalize(s)));
 const originalY=new Set(english.syllables.map(([s])=>normalize(s)));
 for(const row of bank.sentence){
  assert.equal(originalS.has(normalize(row.spokenText)),false,row.id);
  assert.equal(ext.includes('"'+row.spokenText+'"'),false,row.id);
 }
 for(const row of bank.syllables){
  assert.equal(originalY.has(normalize(row.spokenText)),false,row.id);
  assert.equal(ext.includes('"'+row.spokenText+'"'),false,row.id);
 }
});
test('language count progression spans 2, 3, 4 and 5 spoken words',()=>{
 assert.deepEqual([...new Set(bank.sentence.map(r=>r.correctCount))].sort(),[2,3,4,5]);
 assert.ok(bank.syllables.some(r=>r.correctCount===4));
});
test('negative cases fail structural acceptance',()=>{
 const badCount=structuredClone(bank);badCount.sentence[0].correctCount=9;
 assert.ok(validate(badCount).some(e=>e.startsWith('wrong unit count')));
 const badId=structuredClone(bank);badId.syllables[0].id=badId.sentence[0].id;
 assert.ok(validate(badId).some(e=>e.startsWith('repeated id')));
 const exposed=structuredClone(bank);exposed.syllables[0].playable=true;
 assert.ok(validate(exposed).some(e=>e.startsWith('unaccepted item')));
 const brokenClap=structuredClone(bank);brokenClap.syllables[0].spokenUnits[0]+='x';
 assert.ok(validate(brokenClap).some(e=>e.startsWith('wrong spoken boundary')));
});
module.exports={validate};
