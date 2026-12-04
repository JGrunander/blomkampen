'use strict';
const assert = require('node:assert/strict');
const { test } = require('node:test');
const source = require('../content/source/icelandic-282.json');
const locales = ["sv","en","sr","de","es","zh-Hans","ja","ko","fr","fi","nb","da","is"];
const expected = [
  ['SVEITARFÉLÖG','municipality','is.ordinary.281.01','neuter','sveitarfélag','sveitarfélög'],
  ['SAMKOMULÖG','agreement','is.ordinary.281.02','neuter','samkomulag','samkomulög'],
  ['UMSÆKJENDUR','applicant','is.ordinary.281.03','masculine','umsækjandi','umsækjendur'],
  ['LÖGHEIMILI','legal-residence','is.ordinary.281.04','neuter','lögheimili','lögheimili'],
];
function checkRow(row,index){
  const [answer,concept,sourceEntry,gender,singular,plural]=expected[index];
  assert.equal(row.entryId,'is.ordinary.282.'+String(index+1).padStart(2,'0'));
  assert.equal(row.conceptId,'ordinary.grammar.plural.accessible-service-'+concept); assert.equal(row.sourceEntryId,sourceEntry);
  assert.equal(row.displayWord,answer); assert.deepEqual(row.acceptedAnswers,[answer]); assert.equal(row.language,'is'); assert.equal(row.partOfSpeech,'noun');
  assert.equal(row.grammaticalGender,gender); assert.equal(row.grammaticalNumber,'plural'); assert.equal(row.exerciseType,'grammar-completion');
  assert.deepEqual(row.categoryIds,['grammar']); assert.equal(row.level,'hard'); assert(row.levelReason.trim());
  assert.match(row.formEvidence.source,/^https:\/\//u); assert.equal(row.formEvidence.singular,singular); assert.equal(row.formEvidence.plural,plural);
  assert.equal(row.formEvidence.independentNativeAcceptance,false);
  const pairs={...row.hintTranslations,is:row}; assert.deepEqual(Object.keys(pairs),locales);
  for(const [locale,pair] of Object.entries(pairs)){
    assert.notEqual(pair.hint,pair.vagueHint,locale);
    for(const clue of [pair.hint,pair.vagueHint]){
      assert.equal(clue,clue.trim().normalize('NFC')); assert.match(clue,/[.!?。！？]$/u);
      const tokens=clue.toLocaleUpperCase('is-IS').match(/[\p{L}\p{M}]+/gu)??[];
      assert(!tokens.includes(answer),'Answer appears in '+locale+' clue for '+answer);
    }
  }
}
function checkSource(candidate){
  assert.equal(candidate.id,'icelandic282'); assert.equal(candidate.stage,'ordinary-grammar-source-candidate-not-runtime');
  assert.equal(candidate.baseMain,'a9904eb2516c3faa32cf4e08387fc0f7a09588d2'); assert.deepEqual(candidate.dependsOn,['icelandic281']);
  assert.equal(candidate.publishedEntries,0); assert.equal(candidate.visibleInLanguageOptions,false); assert.deepEqual(candidate.clueLocales,locales);
  assert.equal(candidate.stagedEntries,expected.length); assert.equal(candidate.rows.length,expected.length); assert.equal(candidate.sourcePairs,expected.length*locales.length);
  assert.equal(candidate.newNativePairs,expected.length); assert.equal(candidate.newAuthoredSupportPairs,expected.length*(locales.length-1));
  assert.equal(candidate.semanticPairReview.modelAuthoredPairs,candidate.sourcePairs);
  for(const field of ['entryId','conceptId','displayWord','sourceEntryId']) assert.equal(new Set(candidate.rows.map(row=>row[field])).size,expected.length);
  candidate.rows.forEach(checkRow);
}
test('draft source has 4 plural process entries and 52 pairs with runtime disabled',()=>checkSource(source));
source.rows.forEach((row,index)=>test(row.displayWord+' has its intended form and 13 reviewed clue pairs',()=>checkRow(row,index)));
for(const [name,mutate] of Object.entries({
  'missing Korean pair':d=>{delete d.rows[0].hintTranslations.ko;},
  'answer appears in an Icelandic clue':d=>{d.rows[3].hint='LÖGHEIMILI.';},
  'same direct and vague text':d=>{d.rows[2].vagueHint=d.rows[2].hint;},
  'wrong plural evidence':d=>{d.rows[1].formEvidence.plural='samkomulag';},
  'duplicated source entry':d=>{d.rows[3].sourceEntryId=d.rows[2].sourceEntryId;},
  'wrong number':d=>{d.rows[0].grammaticalNumber='singular';},
  'missing dependency':d=>{d.dependsOn=[];},
  'runtime activated':d=>{d.visibleInLanguageOptions=true;},
})) test('rejects '+name,()=>{const d=structuredClone(source);mutate(d);assert.throws(()=>checkSource(d));});
