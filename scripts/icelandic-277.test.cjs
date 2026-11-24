'use strict';
const assert = require('node:assert/strict');
const { test } = require('node:test');
const source = require('../content/source/icelandic-277.json');
const locales = ["sv","en","sr","de","es","zh-Hans","ja","ko","fr","fi","nb","da","is"];
const expected = [
  ['LEIÐSÖGUHUNDUR','accessible-travel-guide-dog','masculine','leiðsöguhundar'],
  ['FÉLAGSSKÍRTEINI','accessible-travel-membership-card','neuter','félagsskírteini'],
  ['LEYFISKORT','accessible-travel-permit-card','neuter','leyfiskort'],
  ['AKSTURSÞJÓNUSTA','accessible-travel-transport-service','feminine','akstursþjónustur'],
];
function checkRow(row,index){
  const [answer,concept,gender,plural]=expected[index];
  assert.equal(row.entryId,'is.ordinary.277.'+String(index+1).padStart(2,'0'));
  assert.equal(row.conceptId,'ordinary.common.'+concept);
  assert.equal(row.displayWord,answer); assert.deepEqual(row.acceptedAnswers,[answer]);
  assert([...answer].every(letter=>source.alphabet.includes(letter)));
  assert.equal(row.language,'is'); assert.equal(row.partOfSpeech,'noun');
  assert.equal(row.grammaticalGender,gender); assert.equal(row.grammaticalNumber,'singular');
  assert.equal(row.exerciseType,'vocabulary'); assert.deepEqual(row.categoryIds,['legacy-53616b6572']);
  assert.equal(row.level,'hard'); assert(row.levelReason.trim());
  assert.equal(row.dictionary.externalEntryRead,true); assert.equal(row.dictionary.definitionRead,true); assert.equal(row.dictionary.formEvidenceRead,true);
  assert.equal(row.dictionary.observedHeadword,answer.toLocaleLowerCase('is-IS'));
  assert.equal(row.dictionary.observedIndefiniteNominativePlural,plural);
  assert.match(row.dictionary.definitionSource,/^https:\/\//u); assert.match(row.dictionary.formEvidenceSource,/^https:\/\//u);
  assert.match(row.dictionary.evidenceDigestSHA256,/^[a-f0-9]{64}$/u); assert.equal(row.dictionary.independentNativeAcceptance,false);
  assert.deepEqual(row.originalPairEvidence.reviewedLocales,locales);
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
  assert.equal(candidate.id,'icelandic277'); assert.equal(candidate.stage,'ordinary-source-candidate-not-runtime');
  assert.equal(candidate.baseMain,'a9904eb2516c3faa32cf4e08387fc0f7a09588d2');
  assert.equal(candidate.publishedEntries,0); assert.equal(candidate.visibleInLanguageOptions,false); assert.deepEqual(candidate.clueLocales,locales);
  assert(candidate.dependsOn.includes('icelandic276')); assert.equal(candidate.stagedEntries,expected.length); assert.equal(candidate.rows.length,expected.length);
  assert.equal(candidate.sourcePairs,expected.length*locales.length); assert.equal(candidate.newNativePairs,expected.length);
  assert.equal(candidate.newAuthoredSupportPairs,expected.length*(locales.length-1)); assert.equal(candidate.semanticPairReview.modelAuthoredPairs,candidate.sourcePairs);
  for(const field of ['entryId','conceptId','displayWord']) assert.equal(new Set(candidate.rows.map(row=>row[field])).size,expected.length);
  candidate.rows.forEach(checkRow);
}
test('draft source has 4 independent travel-support entries and 52 pairs with runtime disabled',()=>checkSource(source));
source.rows.forEach((row,index)=>test(row.displayWord+' has its intended sense and 13 reviewed clue pairs',()=>checkRow(row,index)));
for(const [name,mutate] of Object.entries({
  'missing Korean pair':d=>{delete d.rows[0].hintTranslations.ko;},
  'answer appears in Icelandic clue':d=>{d.rows[1].hint='FÉLAGSSKÍRTEINI.';},
  'same clue levels':d=>{d.rows[2].vagueHint=d.rows[2].hint;},
  'wrong gender':d=>{d.rows[3].grammaticalGender='masculine';},
  'duplicated concept':d=>{d.rows[3].conceptId=d.rows[2].conceptId;},
  'invalid digest':d=>{d.rows[0].dictionary.evidenceDigestSHA256='x';},
  'missing dependency':d=>{d.dependsOn=d.dependsOn.filter(id=>id!=='icelandic276');},
  'runtime activated':d=>{d.visibleInLanguageOptions=true;},
})) test('rejects '+name,()=>{const d=structuredClone(source);mutate(d);assert.throws(()=>checkSource(d));});
