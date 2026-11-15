const assert=require('node:assert/strict');
const {audit}=require('./audit-icelandic-source-06.cjs');
const {compileSources}=require('./icelandic-source-01.cjs');
const {compileGrammar}=require('./icelandic-grammar-source-05.cjs');
function auditGrammarBlocks(bank,sources,grammarSources){
 assert(grammarSources.length>0);
 const result=audit(bank,sources,grammarSources[0]),vocabulary=compileSources(sources,bank);
 const ids=new Set(vocabulary.entries.map(e=>e.entryId)),contexts=new Set(),grammarLedger=[];
 for(let i=0;i<grammarSources.length;i++){
  const source=grammarSources[i],compiled=compileGrammar(source,vocabulary,bank);
  for(const row of source.rows){assert(!contexts.has(row.context),'Duplicate grammar context');contexts.add(row.context);grammarLedger.push({entryId:row.entryId,word:row.displayWord,baseEntryId:row.baseEntryId,target:row.target,context:row.context,level:row.level,primaryFormEvidence:row.primaryFormEvidence,independentContextAcceptance:false});}
  for(const entry of compiled.entries){assert(!ids.has(entry.entryId),'Duplicate grammar ID across blocks');ids.add(entry.entryId);
   if(i===0)continue;
   result.levels[entry.difficulty]++;
   for(const id of entry.categoryIds){result.categories[id]??={vocabulary:0,grammar:0,entryIds:[]};result.categories[id].grammar++;result.categories[id].entryIds.push(entry.entryId);}
  }
  if(i>0){result.candidateEntries+=compiled.entries.length;result.grammarCandidates+=compiled.entries.length;result.candidateCluePairs+=compiled.entries.length*compiled.clueLocales.length;}
 }
 result.grammarLedger=grammarLedger;
 result.registeredCategoryInventory=result.registeredCategoryInventory.map(c=>({...c,vocabulary:result.categories[c.id]?.vocabulary??0,grammar:result.categories[c.id]?.grammar??0,sourceCoverage:result.categories[c.id]?'candidates-only':'not-yet-represented'}));
 result.unrepresentedCategoryIds=result.registeredCategoryInventory.filter(c=>c.sourceCoverage==='not-yet-represented').map(c=>c.id);
 return result;
}
module.exports={auditGrammarBlocks};
