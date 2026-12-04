'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const {rehearsal,lengthTrialRounds}=require('./rehearse-italian-oral-flow.cjs');
const {load}=require('./audit-italian-intake.cjs');
const odd={id:'test-odd',moment:'oddOnset',answer:'mela',options:['mela','pane','pera'],
 spokenUnits:['mela','pane','pera'],explanation:'La mela inizia con un suono diverso.',sourcePlayable:false};
const deletion={id:'test-remove',moment:'removePart',answer:'tappi',options:['tappi','cane','sole'],
 spokenUnits:['cavatappi','cava'],explanation:'Rimane tappi.',sourcePlayable:false};
test('next works before the child answers, with sound still denied',()=>{
 for(const round of [odd,deletion]){
  const f=rehearsal(round,0);
  assert.equal(f.listen().played,false);
  assert.equal(f.view().nextVisible,true);
  assert.equal(f.next().withoutAnswer,true);
  assert.equal(f.view().advanced,true);
 }
});
test('wrong then correct keeps the same displayed choices and gives explanation',()=>{
 const f=rehearsal(odd,2),before=f.view().options;
 assert.equal(f.choose('pane').canTryAgain,true);
 assert.deepEqual(f.view().options,before);
 assert.equal(f.view().explanation,null);
 assert.equal(f.choose('mela').correct,true);
 assert.match(f.view().explanation,/mela/i);
});
test('unapproved source cannot become playable',()=>{
 assert.throws(()=>rehearsal({...odd,sourcePlayable:true}),/incorrectly enabled/);
 assert.throws(()=>rehearsal({...odd,options:['mela','mela','pane']}),/duplicate/);
});
test('two reverse length directions remain one authored pair',()=>{
 const a={id:'it-length-001',moment:'length',answer:'pala',options:['pala','palla'],
 spokenUnits:['pala'],sourcePlayable:false,explanation:'Pala.'};
 const b={...a,answer:'palla',spokenUnits:['palla'],explanation:'Palla.'};
 assert.equal(rehearsal(a).choose('pala').correct,true);
 assert.equal(rehearsal(b).choose('palla').correct,true);
});
test('twenty direction-specific lengths from ten original Italian bases',()=>{
 const rounds=lengthTrialRounds(load());
 assert.equal(rounds.length,20);
 assert.equal(new Set(rounds.map(x=>x.baseId)).size,10);
 for(const r of rounds){
  assert.equal(r.spokenUnits.length,1);
  assert.equal(r.answer,r.spokenUnits[0]);
  assert.equal(r.options.length,2);
  assert.equal(rehearsal(r).choose(r.answer).correct,true);
 }
});
test('faro/farro replaces the vowel-confounded polo/pollo source pair',()=>{
 const pairs=load()['length-contrast'].pairs;
 const pair=pairs.find(x=>x.id==='it-length-004');
 assert.equal(pair.short,'faro');
 assert.equal(pair.long,'farro');
 assert.deepEqual(pair.variants.map(x=>x.correctAnswer),['faro','farro']);
 assert.equal(pairs.some(x=>x.short==='polo'||x.long==='pollo'),false);
});
test('reject reversed or invented direction mapping before source-only rehearsal',()=>{
 const d=load();d['length-contrast'].pairs[0].variants[1].correctAnswer='pala';
 assert.throws(()=>lengthTrialRounds(d),/reversed\/invalid direction/);
});
