const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const {auditBank,entrySignature}=require('./audit-existing-content.cjs');
const round3=require('../content/source/clue-review-round3-20261229.json');
function inspect(bank,baseline,expansion){
 const ids=new Map(bank.entries.map(e=>[e.entryId,e]));assert.equal(ids.size,bank.entries.length,'Duplicate entry ID');
 for(const {entryId,reviewed} of require('../content/source/launch-sv-clue-revisions.json')){
  const entry=ids.get(entryId);
  // The review of 29 December 2026 may replace exactly these texts, never any others.
  const current={...reviewed};
  for(const row of round3)if(row.entryId===entryId&&current[row.field]===row.previous)current[row.field]=row.reviewed;
  assert.deepEqual({hint:entry?.hint,vagueHint:entry?.vagueHint},current,'Missing reviewed launch clue pair '+entryId);
 }
 const audit=auditBank(bank,[],baseline);
 assert.equal(audit.summary.unresolvedLevelConflicts,0,'unresolvedLevelConflicts');
 // The common words from 30 December 2026 have clues in Swedish and English so far; everydayWords.test.ts checks them.
 const everyLanguage=auditBank({...bank,entries:bank.entries.filter(e=>!e.entryId.startsWith('everyday.'))},[],baseline);
 assert.equal(everyLanguage.summary.missingClueLookups,0,'missingClueLookups');
 for(const k of ['missing-direct-clue','missing-indirect-clue','identical-direct-indirect-clue','possible-answer-leak:hint','possible-answer-leak:vagueHint'])assert.equal(audit.summary.flags[k]||0,0,k);
 // Keep original reviews intact. A later reviewed revision authorizes only its exact pair of signatures.
 const successors = new Map(require('../content/source/sync-review-successors.json').entries.map(row => [row.entryId, row]));
 function checkReviewedEntry(id, group, previous, entry) {
  const current = entrySignature(entry);
  if (current === previous) return;
  const successor = successors.get(id);
  assert.ok(successor && successor.previous[group] === previous && successor.current === current, 'Changed reviewed entry '+id+' ('+group+')');
 }
 const signatures={};
 for(const k of ['reviewedEntrySignatures','secondReviewSignatures']){
  const pairs=Object.entries(baseline[k]||{});assert(pairs.length,'Missing baseline signatures');
  for(const [id,s]of pairs){assert(ids.has(id),'Missing baseline entry '+id);checkReviewedEntry(id,k,s,ids.get(id));}
  signatures[k]=pairs.length;
 }
 for(const [id,s]of Object.entries(expansion.entrySignatures||{})){assert(ids.has(id),'Missing expansion entry '+id);checkReviewedEntry(id,'entrySignatures',s,ids.get(id));}
 const cardinals=bank.entries.filter(e=>e.conceptId.startsWith('math.cardinal.'));
 assert.equal(Object.keys(expansion.entrySignatures).length,198);
 const expected=[...Array.from({length:20},(_,i)=>i+1),100,1000],languages=Object.keys(bank.languageVariants);
 assert.equal(cardinals.length,expected.length*languages.length);
 for(const n of expected)for(const l of languages)assert.equal(cardinals.filter(e=>e.conceptId==='math.cardinal.'+n && e.language===l).length,1,'Missing cardinal '+n+' '+l);
 const geographyDirectory=path.join(root,'content/source');
 const geographyFiles=fs.readdirSync(geographyDirectory).filter(name=>/^geography-(?:europe|world)-.*\.json$/.test(name));
 const geographyRows=geographyFiles.flatMap(name=>JSON.parse(fs.readFileSync(path.join(geographyDirectory,name),'utf8')).entries.filter(e=>e.reviewStatus==='published'));
 const geographyEntryIds=new Set(geographyRows.map(e=>e.entryId));
 assert.equal(geographyEntryIds.size,geographyRows.length,'Duplicate entry IDs in geography batches');
 const added=bank.entries.filter(e=>geographyEntryIds.has(e.entryId));
 assert.equal(added.length,geographyEntryIds.size,'Published geography batch entries must remain reachable');
 for(const e of added)assert.equal(e.reviewStatus,'published','Geography entry unexpectedly unpublished: '+e.entryId);
 const expandedConcepts=[...new Set(added.map(e=>e.conceptId))];
 for(const c of expandedConcepts)for(const l of languages)assert.equal(bank.entries.filter(e=>e.conceptId===c&&e.language===l).length,1,'Missing or duplicate expansion peer '+c+' '+l);
 const grammarReviews=Object.entries(baseline.grammarReviewSignatures||{});
 for(const [id,signature]of grammarReviews){
  const e=ids.get(id);assert(e,'Missing grammar review '+id);checkReviewedEntry(id,'grammarReviewSignatures',signature,e);
  assert.equal(e.exerciseType,'grammar-completion');
  for(const l of languages){const clue=l===e.language?e:e.hintTranslations?.[l];assert(clue?.hint?.trim()&&clue?.vagueHint?.trim(),'Missing grammar clue pair '+id+' '+l);assert.notEqual(clue.hint.trim(),clue.vagueHint.trim());}
 }
 const expansionWords=bank.entries.filter(e=>e.entryId.startsWith('wordclass.20261101.'));
 const {exerciseHint}=require('./content-tools.cjs').loadTS('src/content/exercises.ts');
 for(const e of expansionWords)for(const l of languages){const clue=exerciseHint(bank,e,l);assert(clue?.hint&&clue.vagueHint&&clue.hint!==clue.vagueHint,'Missing expansion meaning support '+e.entryId+' '+l);}
 const grammar=bank.entries.filter(e=>e.exerciseType==='grammar-completion'&&!e.vagueHint?.trim());
 return {grammarCapacityNewEntries:bank.entries.filter(e=>e.entryId.startsWith('wordclass.capacity.')).length,grammarFoundationReport:'docs/content-review/grammar-foundation-2026-11-01.md',grammarFoundationNewEntries:bank.entries.filter(e=>e.entryId.startsWith('wordclass.foundation.')).length,wordclassExpansionEntries:expansionWords.length,wordclassMeaningSets:Object.keys(bank.clueSets??{}).length,wordclassClueLanguagePairs:expansionWords.length*languages.length,wordclassReviewReport:"docs/content-review/wordclass-review-2026-11-01.json",publishedEntries:bank.entries.length,vocabularyEntries:audit.summary.vocabularyEntries,vocabularyClueLookups:audit.summary.clueLookups,missingVocabularyClueLookups:audit.summary.missingClueLookups,baselineFirstReviews:signatures.reviewedEntrySignatures,baselineSecondReviews:signatures.secondReviewSignatures,cardinalSecondReviews:198,grammarSecondReviews:grammarReviews.length,grammarClueLanguagePairs:grammarReviews.length*languages.length,expandedGeographyConcepts:expandedConcepts.length,expandedGeographyEntries:added.length,unresolvedLevelConflicts:0,answerLeakFlags:0,grammarEntriesMissingIndirect:grammar.map(e=>e.entryId),longAnswerEntries:audit.ledger.filter(e=>e.flags.includes('long-answer-needs-playability-check')).map(e=>({entryId:e.entryId,word:e.word,language:e.language})),perLanguage:audit.summary.perLanguage};
}
if(require.main===module){
 const bank=JSON.parse(fs.readFileSync(path.join(root,'src/content/published.json'))),baseline=JSON.parse(fs.readFileSync(path.join(root,'content/source/existing-review-decisions.json'))),expansion=JSON.parse(fs.readFileSync(path.join(root,'content/source/expansion-review-signatures.json')));
 const summary=inspect(bank,baseline,expansion);
 if(process.argv.includes('--write')){fs.mkdirSync(path.join(root,'docs/content-review'),{recursive:true});const {loadTS}=require('./content-tools.cjs');const full=loadTS('src/content/grammarReview.ts').applyGrammarReview(require('./catalog-shards.cjs').readBank(),JSON.parse(fs.readFileSync(path.join(root,'src/content/reviews/grammar-foundation.json'),'utf8')));fs.writeFileSync(path.join(root,'docs/content-review/current-workstream.json'),JSON.stringify({...summary,allCatalogEntries:full.entries.length,unpublishedEntries:full.entries.length-bank.entries.length,catalogRevision:full.revision},null,2)+'\n');}
 console.log('PASS: '+JSON.stringify({published:summary.publishedEntries,vocabularyLookups:summary.vocabularyClueLookups,firstReviews:summary.baselineFirstReviews,secondReviews:summary.baselineSecondReviews,cardinalReviews:198,openGrammarEntries:summary.grammarEntriesMissingIndirect.length,longAnswers:summary.longAnswerEntries.length}));
}
module.exports={inspect};






