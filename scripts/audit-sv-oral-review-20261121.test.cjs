#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const fs=require('node:fs');
const path=require('node:path');
const {audit,files}=require('./audit-sv-oral-review-20261121.cjs');

const makeSentence=(id,spokenText)=>{
 const spokenUnits=spokenText.split(' ');
 return {
  id:'soundplay.sv.sentence.candidate.'+id,
  language:'sv',variant:'sentence',spokenText,spokenUnits,
  correctCount:spokenUnits.length,nativeSpeechApproved:false,playable:false,
 };
};
const suggestions=phrases=>audit([{
 sentence:phrases.map((phrase,index)=>makeSentence(String(index+1).padStart(3,'0'),phrase)),
 syllables:[],
}]).advisory.nearIdenticalOneWordSubstitutionPairs;

test('two-word phrases differing in one token appear in advisory review',()=>{
 const result=suggestions(['Hjulet snurrar','Hjulet lossnar']);
 assert.equal(result.length,1);
 assert.deepEqual(result[0].phrases,['Hjulet snurrar','Hjulet lossnar']);
});
test('two-word phrases differing in both tokens are not near-identical',()=>{
 assert.equal(suggestions(['Hjulet snurrar','Flaggan fladdrar']).length,0);
});
test('three-word single-substitution pairs remain in advisory review',()=>{
 assert.equal(suggestions(['Pappa skalar potatis','Pappa planterar potatis']).length,1);
});
test('single-word targets do not generate meaningless near-identical flags',()=>{
 assert.equal(suggestions(['Hund','Katt']).length,0);
});
test('all nine inactive Swedish source banks remain structurally valid',()=>{
 const root=path.resolve(__dirname,'../src/content/soundPlay');
 const documents=files.map(file=>JSON.parse(fs.readFileSync(path.join(root,file),'utf8')));
 const report=audit(documents);
 assert.equal(report.errors.length,0,report.errors.join('; '));
 assert.deepEqual(report.candidates,{sentences:500,syllables:500});
 assert.deepEqual(report.uniqueTargets,{sentences:500,syllables:500});
 assert.equal(report.newlyVerifiedPlayable,0);
 assert.ok(report.advisory.nearIdenticalOneWordSubstitutionPairs.some(pair=>
  pair.phrases[0].trim().split(/\s+/u).length===2
 ),'Two-word comparisons must be audited too');
});
