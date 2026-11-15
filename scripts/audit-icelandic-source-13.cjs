const assert=require('node:assert/strict');
const {auditGrammarBlocks}=require('./audit-icelandic-source-10.cjs');
function auditWithEvidence(bank,sources,grammars,supplements){
 const result=auditGrammarBlocks(bank,sources,grammars),sourceRows=new Map(sources.flatMap(s=>s.rows).map(r=>[r.entryId,r]));
 result.sourceLexicalBeforeSupplement=JSON.parse(JSON.stringify(result.lexical));
 const seen=new Set(),evidenceLedger=[];
 for(const supplement of supplements){
  assert.equal(supplement.stage,'ordinary-primary-evidence-supplement-not-runtime');
  for(const key of ['newEntries','reviewedPairs','newSourceCandidates','newCluePairs'])assert.equal(supplement[key],0);
  assert.equal(supplement.rows.length,supplement.newPrimaryFacts);
  for(const fact of supplement.rows){
   assert(!seen.has(fact.entryId),'Duplicate evidence ID');seen.add(fact.entryId);
   const row=sourceRows.get(fact.entryId),item=result.ledger.find(r=>r.entryId===fact.entryId);assert(row&&item,'Missing source ID');
   assert.equal(fact.word,row.displayWord);assert.equal(fact.partOfSpeech,row.partOfSpeech);
   assert(!item.primaryFormOrGenderEvidenceRead,'Evidence already counted');
   assert.equal(fact.fact,row.partOfSpeech==='noun'?'lemma-gender':'selected-form');assert(['noun','adjective'].includes(row.partOfSpeech));
   assert.equal(fact.grammaticalGender,row.partOfSpeech==='noun'?row.grammaticalGender:'masculine');
   assert.equal(fact.read,true);assert(/^https:\/\//.test(fact.sourceUrl));assert(fact.location.trim());
   for(const key of ['fullDictionaryEntryRead','fullMeaningAndNativeAcceptance','actualTTS'])assert.equal(fact[key],false);
   result.lexical[row.partOfSpeech].primaryEvidence++;result.lexical[row.partOfSpeech].open--;
   item.primaryFormOrGenderEvidenceRead=true;item.supplementId=supplement.id;
   evidenceLedger.push({...fact,supplementId:supplement.id});
  }
 }
 result.primaryEvidenceSupplement={facts:evidenceLedger.length,ledger:evidenceLedger,scope:'Limited primary facts only;dated source counters preserved. No new candidates,clues or runtime acceptance.'};
 return result;
}
module.exports={auditWithEvidence};
