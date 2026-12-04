const assert=require('node:assert/strict'),fs=require('node:fs');
const source=require('../content/source/norwegian-bokmal-58.json');
function applyNorwegianFormats(bank){
 const added=[];assert.equal(source.items.length,2);
 for(const r of source.items){
  const e=bank.entries.find(e=>e.entryId===r.sourceEntryId);assert.ok(e);
  assert.equal(e.acceptedAnswers[0],r.expectedSourceAnswer);assert.equal(e.exerciseType,r.expectedSourceType);assert.equal(e.conceptId,r.expectedConceptId);
  assert.equal(e.hint,r.expectedSourceHint);assert.equal(e.vagueHint,r.expectedSourceVagueHint);
  assert.deepEqual(e.categoryIds,r.categoryIds);assert.equal(e.partOfSpeech,r.partOfSpeech);
  assert.ok(!bank.entries.some(e=>e.language==='nb'&&(e.conceptId===r.expectedConceptId||e.acceptedAnswers.includes(r.word))));
  assert.deepEqual(Object.keys(r.clues).sort(),Object.keys(bank.languageVariants).filter(l=>l!=='nb').sort());
  for(const pair of [r,...Object.values(r.clues)]){assert.ok(pair.hint&&pair.vagueHint);assert.notEqual(pair.hint,pair.vagueHint);assert.ok(!pair.hint.toUpperCase().includes(r.word));assert.ok(!pair.vagueHint.toUpperCase().includes(r.word));}
  assert.equal(r.level,'hard');assert.ok(r.levelReason.length>50);
  added.push({entryId:r.entryId,conceptId:r.expectedConceptId,language:'nb',categoryIds:r.categoryIds,displayWord:r.word,acceptedAnswers:[r.word],hint:r.hint,vagueHint:r.vagueHint,hintTranslations:r.clues,difficulty:'hard',exerciseType:'vocabulary',reviewStatus:'published',inputAlphabetId:'nb',partOfSpeech:r.partOfSpeech,partOfSpeechReviewed:true,reviewNote:source.review});
 }
 return require('./norwegian-bokmal-60.cjs').applyBokmalClueRepairs({...bank,entries:[...bank.entries,...added]});
}
if(require.main===module){
 const {loadTS}=require('./content-tools.cjs'),{exerciseHint,equivalentEntry}=loadTS('src/content/exercises.ts');
 const bank=JSON.parse(fs.readFileSync('src/content/published.json'));let clues=0,peers=0;
 for(const r of source.items){const e=bank.entries.find(e=>e.entryId===r.entryId);assert.ok(!e.requiredMediaId);assert.equal(e.acceptedAnswers[0],r.word);
  assert.deepEqual(require('../src/content/word-levels-norwegian-continuation.json').nb[e.entryId],{word:r.word,level:r.level});
  for(const l of Object.keys(bank.languageVariants)){assert.deepEqual(JSON.parse(JSON.stringify(exerciseHint(bank,e,l))),l==='nb'?{hint:r.hint,vagueHint:r.vagueHint}:r.clues[l]);clues++;}
  for(const peer of bank.entries.filter(p=>p.language!=='nb'&&p.conceptId===e.conceptId)){assert.equal(equivalentEntry(bank,peer,'nb')?.entryId,e.entryId);assert.ok(exerciseHint(bank,peer,'nb')?.vagueHint);peers++;}
 }assert.equal(peers,18);console.log({newWords:2,clueLookups:clues,formatMeaningLookups:peers,assignedImages:0});
}
module.exports={applyNorwegianFormats};
