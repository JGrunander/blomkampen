const assert=require('node:assert/strict');
const {auditCompiled}=require('./audit-icelandic-source-06.cjs');
const {compileSources}=require('./icelandic-source-01.cjs');
const {compileGrammar}=require('./icelandic-grammar-source-05.cjs');
function auditGrammarBlocks(bank,sources,grammarSources){
 assert(grammarSources.length>0);
 const ids=new Set(),contexts=new Set(),grammarLedger=[];
 for(const {rows} of grammarSources){
  for(const row of rows){
   assert(!contexts.has(row.context),'Duplicate grammar context');
   assert(!ids.has(row.entryId),'Duplicate grammar ID across blocks');
   contexts.add(row.context);
   ids.add(row.entryId);
   grammarLedger.push({entryId:row.entryId,word:row.displayWord,baseEntryId:row.baseEntryId,target:row.target,context:row.context,level:row.level,primaryFormEvidence:row.primaryFormEvidence,independentContextAcceptance:false});
  }
 }
 const vocabulary=compileSources(sources,bank);
 for(const entry of vocabulary.entries)assert(!ids.has(entry.entryId),'Duplicate grammar and vocabulary ID');
 const first=compileGrammar(grammarSources[0],vocabulary,bank);
 const result=auditCompiled(bank,sources,vocabulary,first);
 for(const source of grammarSources.slice(1)){
  const compiled=compileGrammar(source,vocabulary,bank);
  for(const entry of compiled.entries){
   result.levels[entry.difficulty]++;
   for(const id of entry.categoryIds){result.categories[id]??={vocabulary:0,grammar:0,entryIds:[]};result.categories[id].grammar++;result.categories[id].entryIds.push(entry.entryId);}
  }
  result.candidateEntries+=compiled.entries.length;result.grammarCandidates+=compiled.entries.length;result.candidateCluePairs+=compiled.entries.length*compiled.clueLocales.length;
 }
 result.grammarLedger=grammarLedger;
 result.registeredCategoryInventory=result.registeredCategoryInventory.map(c=>({...c,vocabulary:result.categories[c.id]?.vocabulary??0,grammar:result.categories[c.id]?.grammar??0,sourceCoverage:result.categories[c.id]?'candidates-only':'not-yet-represented'}));
 result.unrepresentedCategoryIds=result.registeredCategoryInventory.filter(c=>c.sourceCoverage==='not-yet-represented').map(c=>c.id);
 return result;
}
module.exports={auditGrammarBlocks};
