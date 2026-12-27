#!/usr/bin/env node
'use strict';
// Draft-source-only Node regression. A pass does not mean the app can play this content.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const bank=JSON.parse(fs.readFileSync(path.join(root,'src/content/soundPlay/en-AU-rhyme-onset-20261122-extra-draft.json'),'utf8'));
const images=JSON.parse(fs.readFileSync(path.join(root,'src/content/englishSoundPlayPictures.json'),'utf8'));
function validate(source){
 const errors=[],ids=new Set(),pairs=new Set();
 for(const row of [...source.rhyme,...source.onset]){
  const pair=row.variant+'|'+row.spokenCue.toLowerCase()+'|'+row.answer.toLowerCase();
  if(ids.has(row.id))errors.push('duplicate id '+row.id);ids.add(row.id);
  if(pairs.has(pair))errors.push('duplicate target '+row.id);pairs.add(pair);
  if(!['rhyme','onset'].includes(row.variant)||row.language!=='en-AU')errors.push('bad locale or mode '+row.id);
  if(!row.spokenCue||row.spokenCue===row.answer||!row.phoneticFocus)errors.push('bad prompt '+row.id);
  if(!Array.isArray(row.options)||row.options.length!==3||new Set(row.options).size!==3||row.options[row.correctIndex]!==row.answer)errors.push('wrong options '+row.id);
  if(row.pictureKeys?.join('|')!==row.options?.join('|')||row.options.some(w=>!images[w])||new Set(row.options.map(w=>images[w])).size!==3)errors.push('missing/duplicated picture '+row.id);
  if(row.playable!==false||row.nativeSpeechApproved!==false||row.actualAudioVerified!==false||row.deviceBrowserVerified!==false)errors.push('unverified exercise activated '+row.id);
 }
 return errors;
}
test('counts, IDs, image keys, answer positions, and drafts remain safe',()=>{
 assert.equal(bank.rhyme.length,35);
 assert.equal(bank.onset.length,65);
 assert.deepEqual(validate(bank),[]);
});
test('incorrect answer or duplicated ID cannot pass source validator',()=>{
 const wrong=structuredClone(bank);wrong.rhyme[0].correctIndex=(wrong.rhyme[0].correctIndex+1)%3;
 assert.ok(validate(wrong).some(e=>e.startsWith('wrong options')));
 const repeated=structuredClone(bank);repeated.onset[0].id=repeated.rhyme[0].id;
 assert.ok(validate(repeated).some(e=>e.startsWith('duplicate id')));
});
test('missing picture and unsafe activation are caught',()=>{
 const noImage=structuredClone(bank);noImage.onset[0].pictureKeys[0]='not-a-picture';
 assert.ok(validate(noImage).some(e=>e.startsWith('missing/duplicated picture')));
 const activated=structuredClone(bank);activated.rhyme[0].playable=true;
 assert.ok(validate(activated).some(e=>e.startsWith('unverified exercise activated')));
});
module.exports={validate};
