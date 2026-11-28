'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const source = require('../content/source/icelandic-270.json');
const vocabulary = require('../content/source/icelandic-269.json');

const locales = ["sv","en","sr","de","es","zh-Hans","ja","ko","fr","fi","nb","da","is"];
const expected = [
  ['STRÆTÓSKÝLI', 'bus-shelter', 'is.ordinary.269.01', 'neuter', 'strætóskýli'],
  ['STRÆTÓMIÐAR', 'bus-ticket', 'is.ordinary.269.02', 'masculine', 'strætómiði'],
  ['TÍMATÖFLUR', 'public-transport-timetable', 'is.ordinary.269.03', 'feminine', 'tímatafla'],
  ['SKIPTISTÖÐVAR', 'transfer-station', 'is.ordinary.269.04', 'feminine', 'skiptistöð'],
];

function checkRow(row,index) {
  const [answer,concept,sourceId,gender,singular]=expected[index];
  assert.equal(row.entryId,'is.ordinary.270.'+String(index+1).padStart(2,'0'));
  assert.equal(row.conceptId,'ordinary.grammar.plural.'+concept);
  assert.equal(row.sourceEntryId,sourceId);
  assert.equal(row.displayWord,answer);
  assert.deepEqual(row.acceptedAnswers,[answer]);
  assert.equal(row.language,'is');
  assert.equal(row.partOfSpeech,'noun');
  assert.equal(row.grammaticalGender,gender);
  assert.equal(row.grammaticalNumber,'plural');
  assert.equal(row.exerciseType,'grammar-completion');
  assert.deepEqual(row.categoryIds,['grammar']);
  assert.equal(row.level,'hard');
  assert(row.levelReason.trim());
  assert.equal(row.formEvidence.singular,singular);
  assert.equal(row.formEvidence.plural,answer.toLocaleLowerCase('is-IS'));
  assert.match(row.formEvidence.source,/^https:\/\//u);
  assert.equal(row.formEvidence.independentNativeAcceptance,false);
  assert(vocabulary.rows.some(item=>item.entryId===sourceId));

  const pairs={...row.hintTranslations,is:row};
  assert.deepEqual(Object.keys(pairs),locales);
  for(const [locale,pair] of Object.entries(pairs)){
    assert.notEqual(pair.hint,pair.vagueHint,locale);
    for(const clue of [pair.hint,pair.vagueHint]){
      assert.equal(clue,clue.trim().normalize('NFC'));
      assert.match(clue,/[.!?。！？]$/u);
      const tokens=clue.toLocaleUpperCase('is-IS').match(/[\p{L}\p{M}]+/gu)??[];
      assert(!tokens.includes(answer),'Plural answer appears in '+locale+' clue for '+answer);
    }
  }
}
function checkSource(candidate){
  assert.equal(candidate.id,'icelandic270');
  assert.equal(candidate.stage,'ordinary-grammar-source-candidate-not-runtime');
  assert.deepEqual(candidate.dependsOn,['icelandic269']);
  assert.equal(candidate.baseMain,vocabulary.baseMain);
  assert.equal(candidate.publishedEntries,0);
  assert.equal(candidate.visibleInLanguageOptions,false);
  assert.deepEqual(candidate.clueLocales,locales);
  assert.equal(candidate.stagedEntries,expected.length);
  assert.equal(candidate.rows.length,expected.length);
  assert.equal(candidate.sourcePairs,expected.length*locales.length);
  assert.equal(candidate.newNativePairs,expected.length);
  assert.equal(candidate.newAuthoredSupportPairs,expected.length*(locales.length-1));
  assert.equal(candidate.semanticPairReview.modelAuthoredPairs,candidate.sourcePairs);
  for(const field of ['entryId','conceptId','displayWord'])assert.equal(new Set(candidate.rows.map(row=>row[field])).size,expected.length);
  candidate.rows.forEach(checkRow);
}
test('grammar source has 4 plural tasks and 52 pairs with runtime disabled',()=>checkSource(source));
source.rows.forEach((row,index)=>test(row.displayWord+' has evidence and 13 facit-safe clue pairs',()=>checkRow(row,index)));
for(const [name,mutate] of Object.entries({
  'missing Norwegian pair':draft=>{delete draft.rows[0].hintTranslations.nb;},
  'unchanged answer leaked in English clue':draft=>{draft.rows[0].hintTranslations.en.hint='STRÆTÓSKÝLI.';},
  'same clue levels':draft=>{draft.rows[1].vagueHint=draft.rows[1].hint;},
  'wrong plural form':draft=>{draft.rows[2].formEvidence.plural='tímatafla';},
  'missing vocabulary dependency':draft=>{draft.rows[3].sourceEntryId='missing';},
  'duplicated answer':draft=>{draft.rows[3].displayWord=draft.rows[2].displayWord;},
  'wrong exercise type':draft=>{draft.rows[1].exerciseType='vocabulary';},
  'runtime activated':draft=>{draft.visibleInLanguageOptions=true;},
})){
  test('rejects '+name,()=>{const draft=structuredClone(source);mutate(draft);assert.throws(()=>checkSource(draft));});
}

