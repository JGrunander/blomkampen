#!/usr/bin/env node
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const bank=JSON.parse(fs.readFileSync(path.join(root,'src/content/soundPlay/en-AU-onset-101-150-20261123-draft.json'),'utf8'));
const imagePath=process.env.SOUND_PLAY_IMAGE_FILE||path.join(root,'src/content/englishSoundPlayPictures.json');
const images=JSON.parse(fs.readFileSync(imagePath,'utf8'));
const distractorOnsets={fish:'/f/',moon:'/m/',chair:'/tʃ/',goat:'/g/',bee:'/b/',sun:'/s/',frog:'/f/',bear:'/b/',key:'/k/',leaf:'/l/',dog:'/d/',cat:'/k/',pig:'/p/',kite:'/k/'};

function validate(source){
 const errors=[],ids=new Set(),cues=new Set(),answers=new Set(),pairs=new Set(),positions=[0,0,0];
 for(const row of source.items||[]){
  const pair=`${row.spokenCue.toLowerCase()}|${row.answer.toLowerCase()}`;
  if(ids.has(row.id))errors.push(`duplicate id ${row.id}`);ids.add(row.id);
  if(cues.has(row.spokenCue.toLowerCase()))errors.push(`duplicate cue ${row.id}`);cues.add(row.spokenCue.toLowerCase());
  if(answers.has(row.answer.toLowerCase()))errors.push(`duplicate answer ${row.id}`);answers.add(row.answer.toLowerCase());
  if(pairs.has(pair))errors.push(`duplicate pair ${row.id}`);pairs.add(pair);
  if(row.language!=='en-AU'||row.variant!=='onset')errors.push(`bad locale or mode ${row.id}`);
  if(row.spokenPrompt!==`Which word starts with the same sound as ${row.spokenCue}?`)errors.push(`bad prompt ${row.id}`);
  if(!row.firstSound||!row.editorialAssessment?.includes(' '))errors.push(`missing assessment ${row.id}`);
  if(!row.answerExplanation?.includes(row.spokenCue)||!row.answerExplanation?.includes(row.answer)||!row.answerExplanation?.includes(row.firstSound))errors.push(`generic explanation ${row.id}`);
  if(!Array.isArray(row.options)||row.options.length!==3||new Set(row.options).size!==3||row.options[row.correctIndex]!==row.answer)errors.push(`wrong options ${row.id}`);
  if(![0,1,2].includes(row.correctIndex))errors.push(`bad correctIndex ${row.id}`);else positions[row.correctIndex]+=1;
  if(row.pictureKeys?.join('|')!==row.options?.join('|')||row.options.some(word=>!images[word])||new Set(row.options.map(word=>images[word])).size!==3)errors.push(`missing or duplicated picture ${row.id}`);
  const wrong=row.options.filter(word=>word!==row.answer);
  if(wrong.some(word=>distractorOnsets[word]===row.firstSound))errors.push(`same-onset distractor ${row.id}`);
  if(row.playable!==false||row.nativeSpeechApproved!==false||row.actualTtsVerified!==false||row.childPictureApproved!==false||row.deviceBrowserVerified!==false)errors.push(`unverified exercise activated ${row.id}`);
 }
 if(source.items?.length!==50)errors.push('expected 50 items');
 if(positions.join('|')!=='17|17|16')errors.push(`unbalanced positions ${positions.join('|')}`);
 return errors;
}

test('50 onset candidates are unique, complete and inactive',()=>{
 assert.deepEqual(validate(bank),[]);
 assert.deepEqual(bank.items.map(row=>Number(row.id.slice(-3))),Array.from({length:50},(_,index)=>index+101));
});
test('every answer and distractor has a distinct pinned picture symbol',()=>{
 for(const row of bank.items){assert.ok(row.options.every(word=>images[word]),row.id);assert.equal(new Set(row.options.map(word=>images[word])).size,3,row.id);}
});
test('distractors do not start with the target first phoneme',()=>{
 for(const row of bank.items){for(const word of row.options.filter(word=>word!==row.answer))assert.notEqual(distractorOnsets[word],row.firstSound,`${row.id}:${word}`);}
});
test('answer positions are balanced 17/17/16',()=>{assert.deepEqual([0,1,2].map(pos=>bank.items.filter(row=>row.correctIndex===pos).length),[17,17,16]);});
test('unsafe mutations are rejected',()=>{
 const wrong=structuredClone(bank);wrong.items[0].correctIndex=2;assert.ok(validate(wrong).some(e=>e.startsWith('wrong options')));
 const duplicate=structuredClone(bank);duplicate.items[1].id=duplicate.items[0].id;assert.ok(validate(duplicate).some(e=>e.startsWith('duplicate id')));
 const picture=structuredClone(bank);picture.items[2].pictureKeys[0]='not-a-picture';assert.ok(validate(picture).some(e=>e.startsWith('missing or duplicated picture')));
 const distractor=structuredClone(bank);const wrongWord=distractor.items[3].options.find(word=>word!==distractor.items[3].answer);distractor.items[3].firstSound=distractorOnsets[wrongWord];assert.ok(validate(distractor).some(e=>e.startsWith('same-onset distractor')));
 const activated=structuredClone(bank);activated.items[4].playable=true;assert.ok(validate(activated).some(e=>e.startsWith('unverified exercise activated')));
 const missing=structuredClone(bank);missing.items[5].editorialAssessment='';assert.ok(validate(missing).some(e=>e.startsWith('missing assessment')));
});
module.exports={validate};
