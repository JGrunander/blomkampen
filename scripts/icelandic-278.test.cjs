'use strict';
const assert = require('node:assert/strict');
const { test } = require('node:test');
const source = require('../content/source/icelandic-278.json');
const vocabulary = require('../content/source/icelandic-277.json');
const locales = ["sv","en","sr","de","es","zh-Hans","ja","ko","fr","fi","nb","da","is"];
const expected = [
  ['LEIÐSÖGUHUNDAR','accessible-travel-guide-dog','masculine','leiðsöguhundur'],
  ['FÉLAGSSKÍRTEINI','accessible-travel-membership-card','neuter','félagsskírteini'],
  ['LEYFISKORT','accessible-travel-permit-card','neuter','leyfiskort'],
  ['AKSTURSÞJÓNUSTUR','accessible-travel-transport-service','feminine','akstursþjónusta'],
];
function checkRow(row,index){
  const [answer,concept,gender,singular]=expected[index]; const vocabularyRow=vocabulary.rows[index];
  assert.equal(row.entryId,'is.ordinary.278.'+String(index+1).padStart(2,'0'));
  assert.equal(row.conceptId,'ordinary.grammar.plural.'+concept); assert.equal(row.sourceEntryId,vocabularyRow.entryId);
  assert.equal(row.displayWord,answer); assert.deepEqual(row.acceptedAnswers,[answer]); assert.equal(row.language,'is');
  assert.equal(row.partOfSpeech,'noun'); assert.equal(row.grammaticalGender,gender); assert.equal(row.grammaticalNumber,'plural');
  assert.equal(row.exerciseType,'grammar-completion'); assert.deepEqual(row.categoryIds,['grammar']); assert.equal(row.level,'hard'); assert(row.levelReason.trim());
  assert.match(row.formEvidence.source,/^https:\/\//u); assert.equal(row.formEvidence.singular,singular);
  assert.equal(row.formEvidence.plural,answer.toLocaleLowerCase('is-IS')); assert.equal(row.formEvidence.independentNativeAcceptance,false);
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
  assert.equal(candidate.id,'icelandic278'); assert.equal(candidate.stage,'ordinary-grammar-source-candidate-not-runtime');
  assert.equal(candidate.baseMain,'a9904eb2516c3faa32cf4e08387fc0f7a09588d2'); assert.deepEqual(candidate.dependsOn,['icelandic277']);
  assert.equal(candidate.publishedEntries,0); assert.equal(candidate.visibleInLanguageOptions,false); assert.deepEqual(candidate.clueLocales,locales);
  assert.equal(candidate.stagedEntries,expected.length); assert.equal(candidate.rows.length,expected.length);
  assert.equal(candidate.sourcePairs,expected.length*locales.length); assert.equal(candidate.newNativePairs,expected.length);
  assert.equal(candidate.newAuthoredSupportPairs,expected.length*(locales.length-1)); assert.equal(candidate.semanticPairReview.modelAuthoredPairs,candidate.sourcePairs);
  for(const field of ['entryId','conceptId','displayWord']) assert.equal(new Set(candidate.rows.map(row=>row[field])).size,expected.length);
  candidate.rows.forEach(checkRow);
}
test('grammar source has 4 plural tasks and 52 pairs with runtime disabled',()=>checkSource(source));
source.rows.forEach((row,index)=>test(row.displayWord+' has evidence and 13 facit-safe clue pairs',()=>checkRow(row,index)));
for(const [name,mutate] of Object.entries({
  'missing Swedish pair':d=>{delete d.rows[0].hintTranslations.sv;},
  'answer leaked':d=>{d.rows[1].hintTranslations.en.hint='FÉLAGSSKÍRTEINI.';},
  'same clue levels':d=>{d.rows[2].vagueHint=d.rows[2].hint;},
  'wrong plural':d=>{d.rows[3].displayWord='AKSTURSÞJÓNUSTA';},
  'missing dependency':d=>{d.dependsOn=[];},
  'duplicated answer':d=>{d.rows[3].displayWord=d.rows[2].displayWord;d.rows[3].acceptedAnswers=[d.rows[2].displayWord];},
  'wrong exercise type':d=>{d.rows[0].exerciseType='vocabulary';},
  'runtime activated':d=>{d.visibleInLanguageOptions=true;},
})) test('rejects '+name,()=>{const d=structuredClone(source);mutate(d);assert.throws(()=>checkSource(d));});
