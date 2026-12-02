const assert=require('node:assert/strict');
const {compileSources}=require('./icelandic-source-01.cjs');
const {compileGrammar}=require('./icelandic-grammar-source-05.cjs');
function auditCompiled(bank,sources,vocabulary,grammar){
 const entries=[...vocabulary.entries,...grammar.entries];assert.equal(new Set(entries.map(e=>e.entryId)).size,entries.length);
 const levels={easy:0,medium:0,hard:0},categories={},lexical={noun:{candidates:0,primaryEvidence:0,open:0},verb:{candidates:0,primaryEvidence:0,open:0},adjective:{candidates:0,primaryEvidence:0,open:0}};
 for(const e of entries){levels[e.difficulty]++;for(const id of e.categoryIds){categories[id]??={vocabulary:0,grammar:0,entryIds:[]};categories[id][e.exerciseType==='grammar-completion'?'grammar':'vocabulary']++;categories[id].entryIds.push(e.entryId);}}
 const ledger=sources.flatMap(source=>source.rows.map(row=>{
  const primary=row.partOfSpeech==='noun'?row.dictionary.primaryLemmaGenderEvidenceRead:row.partOfSpeech==='verb'?row.lexicalEvidence.primaryInfinitiveRead:row.lexicalEvidence.primarySelectedFormRead;
  const c=lexical[row.partOfSpeech];c.candidates++;c[primary?'primaryEvidence':'open']++;
  return{entryId:row.entryId,word:row.displayWord,partOfSpeech:row.partOfSpeech,level:row.level,categoryIds:row.categoryIds,primaryFormOrGenderEvidenceRead:!!primary,fullMeaningAndNativeAcceptance:false};
 }));
 for(const source of sources){
  const part=source.rows[0].partOfSpeech;
  const readKey=part==='noun'?'primaryLemmaGenderEvidenceRead':part==='verb'?'primaryInfinitiveRead':'primarySelectedFormRead';
  const openKey=part==='noun'?'primaryLemmaGenderConfirmationOpen':part==='verb'?'primaryInfinitiveConfirmationOpen':'primarySelectedFormConfirmationOpen';
  const counts=part==='noun'?source.dictionaryReviewCounts:source.lexicalEvidenceCounts;
  const observed=source.rows.filter(row=>(part==='noun'?row.dictionary:row.lexicalEvidence)[readKey]===true).length;
  assert.equal(counts[readKey],observed,source.id+' primary evidence counter');assert.equal(counts[openKey],source.rows.length-observed,source.id+' open evidence counter');
 }
 const publishedIcelandic=bank.entries.filter(e=>e.language==='is').length;assert.equal(publishedIcelandic,0);
 const registeredCategoryInventory=bank.categories.map(c=>({id:c.id,label:c.labels.sv??c.id,vocabulary:categories[c.id]?.vocabulary??0,grammar:categories[c.id]?.grammar??0,sourceCoverage:categories[c.id]?'candidates-only':'not-yet-represented',icelandicApplicability:'not-accepted; local exams and special themes require separate decisions'}));
 return{candidateEntries:entries.length,vocabularyCandidates:vocabulary.entries.length,grammarCandidates:grammar.entries.length,candidateCluePairs:entries.length*vocabulary.clueLocales.length,levels,categories,registeredCategoryInventory,unrepresentedCategoryIds:registeredCategoryInventory.filter(c=>c.sourceCoverage==='not-yet-represented').map(c=>c.id),lexical,ledger,publishedIcelandicEntries:publishedIcelandic,runtimeCatalogueEntries:bank.entries.length,unacceptedEasyVocabularyAnswers:new Set(vocabulary.entries.filter(e=>e.difficulty==='easy').map(e=>e.displayWord)).size,ordinaryEasyTarget:400,targetAccepted:false,scope:'Source coverage only. All registered categories are inventoried,including locale-specific exams;zero candidates is not automatically a required Icelandic gap. Category counts,primary metadata and passing machine checks are not whole-category,linguistic,TTS or device acceptance.'};
}
function audit(bank,sources,grammarSource){
 const vocabulary=compileSources(sources,bank);
 return auditCompiled(bank,sources,vocabulary,compileGrammar(grammarSource,vocabulary,bank));
}
module.exports={audit,auditCompiled};
