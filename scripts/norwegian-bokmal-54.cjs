const assert=require('node:assert/strict'),fs=require('node:fs');
const source=require('../content/source/norwegian-bokmal-54.json');
function applyDistinctVocabulary(bank){
 const byId=new Map(bank.entries.map(e=>[e.entryId,e]));
 const answers=new Set(bank.entries.filter(e=>e.language==='nb'&&e.exerciseType==='vocabulary'&&!e.exerciseKey).map(e=>e.acceptedAnswers[0]));
 const added=[];assert.equal(source.items.length,7);
 for(const r of source.items){
  const original=byId.get(r.sourceEntryId);assert.ok(original,r.sourceEntryId);
  assert.equal(original.exerciseType,'vocabulary');assert.ok(!original.exerciseKey);
  assert.equal(original.acceptedAnswers[0],r.expectedSourceAnswer);assert.equal(original.conceptId,r.expectedConceptId);
  assert.equal(original.hint,r.expectedSourceHint);assert.equal(original.vagueHint,r.expectedSourceVagueHint);
  assert.deepEqual(original.categoryIds,r.categoryIds);assert.equal(original.partOfSpeech,r.partOfSpeech);
  assert.ok(!byId.has(r.entryId));assert.ok(!answers.has(r.word),r.word+' duplicate');answers.add(r.word);
  assert.ok(!bank.entries.some(e=>e.language==='nb'&&e.conceptId===r.expectedConceptId),r.entryId+' already has equivalent');
  assert.ok(r.levelReason.length>30);assert.ok(['easy','medium','hard'].includes(r.level));
  assert.deepEqual(Object.keys(r.clues).sort(),Object.keys(bank.languageVariants).filter(l=>l!=='nb').sort());
  for(const [l,p] of Object.entries(r.clues)){assert.ok(p.hint&&p.vagueHint,l);assert.notEqual(p.hint,p.vagueHint);}
  added.push({entryId:r.entryId,conceptId:original.conceptId,language:'nb',categoryIds:r.categoryIds,displayWord:r.word,acceptedAnswers:[r.word],hint:r.hint,vagueHint:r.vagueHint,hintTranslations:r.clues,difficulty:r.level==='easy'?'easy':'hard',exerciseType:'vocabulary',reviewStatus:'published',inputAlphabetId:'nb',partOfSpeech:r.partOfSpeech,partOfSpeechReviewed:true,translationEntryIds:{[original.language]:original.entryId},reviewNote:'Individually reviewed Bokmål meaning, two clue forms and exact-answer level; AI editorial review, no external native-speaker certification.'});
 }
 return require('./norwegian-bokmal-55.cjs').applyRemainingMeaningLinks({...bank,entries:[...bank.entries,...added]});
}
if(require.main===module){
 const {loadTS}=require('./content-tools.cjs'),{exerciseHint,equivalentEntry}=loadTS('src/content/exercises.ts');
 const bank=JSON.parse(fs.readFileSync('src/content/published.json'));
 const levels=JSON.parse(fs.readFileSync('src/content/word-levels-norwegian-continuation.json')).nb;
 let clues=0,meanings=0;const levelCounts={easy:0,medium:0,hard:0};
 for(const r of source.items){
  const e=bank.entries.find(e=>e.entryId===r.entryId);assert.equal(e.acceptedAnswers[0],r.word);
  assert.deepEqual(levels[r.entryId],{word:r.word,level:r.level});levelCounts[r.level]++;
  assert.deepEqual(e.categoryIds,r.categoryIds);assert.equal(e.partOfSpeech,r.partOfSpeech);
  for(const l of Object.keys(bank.languageVariants)){
   const p=exerciseHint(bank,e,l),expected=require('../content/source/norwegian-bokmal-64.json').entries.find(x=>x.entryId===e.entryId&&x.clueLanguage===l)?.pair??(l==='nb'?r:r.clues[l]);assert.ok(p?.hint&&p?.vagueHint);assert.notEqual(p.hint,p.vagueHint);
   assert.equal(p.hint,expected.hint);assert.equal(p.vagueHint,expected.vagueHint);clues++;
  }
  for(const peer of bank.entries.filter(p=>p.language!=='nb'&&p.conceptId===e.conceptId&&p.exerciseType==='vocabulary'&&!p.exerciseKey)){
   assert.equal(equivalentEntry(bank,peer,'nb')?.entryId,e.entryId);assert.equal(exerciseHint(bank,peer,'nb')?.hint,r.hint);meanings++;
  }
 }
 const ordinary=bank.entries.filter(e=>e.language==='nb'&&e.exerciseType==='vocabulary'&&!e.exerciseKey);
 assert.equal(new Set(ordinary.map(e=>e.acceptedAnswers[0])).size,ordinary.length);
 console.log({newReviewedWords:7,levelCounts,realClueLookups:clues,meaningLookups:meanings,duplicateOrdinaryAnswers:0});
}
module.exports={applyDistinctVocabulary};
