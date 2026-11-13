// Reconcile actual runtime coverage with bounded historical review evidence.
// This audit does not perform or count a new linguistic review.
const fs=require('fs'),assert=require('node:assert/strict'),crypto=require('crypto');
const {loadTS}=require('./content-tools.cjs'),{exerciseHint}=loadTS('src/content/exercises.ts');
const bank=require('../src/content/published.json'),levels=require('../src/content/word-levels.json');
const queue=require('../docs/content-review/danish-coverage-current.json');
const historical=require('../docs/content-review/danish-review-queue-evidence-128.json');
const locales=Object.keys(bank.languageVariants),entries=new Map(bank.entries.map(e=>[e.entryId,e]));
const evidence=new Map(historical.evidence.map(r=>[r.entryId,r.checkpoints]));
const resolution=require('../content/source/danish-129.json');
for(const id of resolution.sourceContextIds)evidence.set(id,[...(evidence.get(id)||[]),'danish129']);
const rows=[],seen=new Set(),missingClues=[],identicalClues=[];let queueLookups=0;
for(const group of queue.unlinkedReviewGroups)for(const context of group.sourceContexts){
 assert(!seen.has(context.entryId),'duplicate context '+context.entryId);seen.add(context.entryId);
 const entry=entries.get(context.entryId);assert(entry,'missing '+context.entryId);
 assert.equal(entry.displayWord,context.word);assert.equal(entry.language,context.language);
 const checks=[];
 for(const locale of locales){const pair=exerciseHint(bank,entry,locale);if(!pair?.hint||!pair.vagueHint){missingClues.push({entryId:entry.entryId,answer:entry.displayWord,wordLanguage:entry.language,clueLanguage:locale});continue;}if(pair.hint===pair.vagueHint)identicalClues.push({entryId:entry.entryId,clueLanguage:locale});checks.push(locale);queueLookups++;}
 const pair=exerciseHint(bank,entry,'da');
 rows.push({entryId:entry.entryId,language:entry.language,answer:entry.displayWord,categoryIds:entry.categoryIds,historicalCheckpoints:evidence.get(entry.entryId)||[],allClueLocalesChecked:checks,danishPairSha256:crypto.createHash('sha256').update(JSON.stringify(pair)).digest('hex'),linguisticAcceptance:'historical-evidence-only-not-renewed'});
}
let snapshotChecks=0;const latestPairs=new Map();
for(const n of [127,128,129]){const source=require('../content/source/danish-'+n+'.json');for(const r of [...(source.reviewed||[]),...(source.reviewedOld||[])])latestPairs.set(r.entryId+'/'+r.language,r);for(const r of source.rows||[])for(const locale of locales)latestPairs.set(r.entry.entryId+'/'+locale,{entryId:r.entry.entryId,language:locale,pair:exerciseHint({ ...bank,entries:[r.entry]},r.entry,locale)});}
for(const r of latestPairs.values()){assert.deepEqual(JSON.parse(JSON.stringify(exerciseHint(bank,entries.get(r.entryId),r.language))),JSON.parse(JSON.stringify(r.pair)),r.entryId+'/'+r.language);snapshotChecks++;}
const danish=bank.entries.filter(e=>e.language==='da'),grammar=danish.filter(e=>e.exerciseType==='grammar-completion');let grammarLookups=0;
for(const e of grammar){const level=levels.da[e.entryId];assert(level,'missing exact level '+e.entryId);assert.equal(level.word,e.displayWord);assert(['easy','medium','hard'].includes(level.level));assert.equal((e.exercisePrompt?.match(/___/g)||[]).length,1,e.entryId);for(const locale of locales){const pair=exerciseHint(bank,e,locale);assert(pair?.hint&&pair.vagueHint);assert.notEqual(pair.hint,pair.vagueHint);assert(pair.hint.endsWith(e.exercisePrompt));assert(pair.vagueHint.endsWith(e.exercisePrompt));grammarLookups++;}}
assert.equal(danish.length,1679+require('../content/source/danish-130.json').newEntries);assert.equal(grammar.length,198+require('../content/source/danish-130.json').newGrammarEntries);assert.equal(rows.length,277);assert.equal(queue.unlinkedReviewGroups.length,133);assert(rows.every(r=>r.historicalCheckpoints.length));assert.equal(snapshotChecks,295);
const report={id:process.env.DANISH_COVERAGE_ID||'danishCoverageResume01',date:new Date().toISOString(),baseCommit:process.env.AUDIT_BASE_COMMIT||null,scope:'Full bounded runtime/evidence reconciliation, not new linguistic or whole-language acceptance',complete:false,newEntries:0,reviewedPairs:0,publishedEntries:danish.length,grammarEntries:grammar.length,queueGroups:queue.unlinkedReviewGroups.length,queueContexts:rows.length,contextsWithHistoricalIdEvidence:rows.filter(r=>r.historicalCheckpoints.length).length,queueClueLookups:queueLookups,missingClues,identicalClues,allQueueCluesPresent:missingClues.length===0,grammarClueLookups:grammarLookups,latest127To129SnapshotPairsMatched:snapshotChecks,categoryInventory:danish.reduce((a,e)=>{for(const id of e.categoryIds)a[id]=(a[id]||0)+1;return a},{}),exerciseTypes:danish.reduce((a,e)=>(a[e.exerciseType]=(a[e.exerciseType]||0)+1,a),{}),finding:'The current legacy audit still projects the danish107-only pending queue (74 groups/218 contexts). All277 current contexts now have historical ID evidence once128/129 are reconciled. This does not certify their semantic content or identical translations. Never report218 as missing Danish words.',remaining:['Historical IDs for265 contexts are evidence, not renewed pair-by-pair linguistic acceptance. Resolve them against their original semantic decisions before completion.','Five historical song contexts and Trollmor need locally valid song context; ordinary noun/verb counterparts do not close song acceptance.','danish130 is integrated after fresh comparison: twelve new neuter exercises. Preserve the original archive as history; do not import it again.','Actual Danish voice, browser, iPad, teacher/QR and final whole-game review remain open. Icelandic waits for ordinary Danish content completion, not Bornholmslek.'],rows};
fs.writeFileSync(process.env.DANISH_COVERAGE_REPORT||'docs/content-review/danish-continuation-coverage-resume-01.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({...report,rows:undefined,categoryInventory:undefined},null,2));
