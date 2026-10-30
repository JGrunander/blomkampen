const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),bank=JSON.parse(fs.readFileSync(path.join(root,'src/content/published.json'))),decisions=JSON.parse(fs.readFileSync(path.join(root,'content/source/existing-review-decisions.json')));
const {entrySignature,auditBank}=require('./audit-existing-content.cjs');
const baseline=bank.entries.filter(e=>Object.hasOwn(decisions.reviewedEntrySignatures,e.entryId));
assert.equal(Object.keys(decisions.reviewedEntrySignatures).length,6446);
assert.equal(baseline.length,6446,'All originally reviewed entries must remain present');
for(const e of baseline)assert.equal(decisions.reviewedEntrySignatures[e.entryId],entrySignature(e),'Stale or missing first review: '+e.entryId);
const audit=auditBank(bank,[],decisions);
for(const name of ['missingClueLookups','unresolvedLevelConflicts'])assert.equal(audit.summary[name],0,name);
for(const name of ['identical-direct-indirect-clue','possible-answer-leak:hint','possible-answer-leak:vagueHint','reused-indirect-clue-needs-semantic-check','possible-alternatives-written-as-one-answer'])assert.equal(audit.summary.flags[name]||0,0,name);
const {loadTS}=require('./content-tools.cjs'),{exerciseHint}=loadTS('src/content/exercises.ts');
const signs=bank.entries.filter(e=>['swedish-sign','swedish-fingerspelling'].includes(e.exerciseType));assert.equal(signs.length,315);
let supports=0;
for(const e of signs)for(const language of Object.keys(bank.languageVariants)){
 const peer=signs.filter(p=>p.language===language&&p.exerciseKey===e.exerciseKey&&p.conceptId===e.conceptId);assert.equal(peer.length,1);
 const actual=exerciseHint(bank,e,language);for(const field of ['hint','vagueHint'])assert.equal(actual?.[field],peer[0][field],'Stale sign support: '+e.entryId+' '+language+' '+field);
 assert.equal(peer[0].inputAlphabetId,'sv');if(language!==e.language)supports++;
}
assert.equal(supports,2520);
for(const [id,signature]of Object.entries(decisions.secondReviewSignatures||{})){
 const entry=bank.entries.find(e=>e.entryId===id);assert(entry,'Missing second-review entry: '+id);
 assert.equal(entrySignature(entry),signature,'Changed second-review pair: '+id);
}
console.log('PASS: 6446 current first-review signatures, all current vocabulary lookups reachable, and 2520 synchronized Swedish-sign support pairs. This does not certify the separate second editorial pass.');
