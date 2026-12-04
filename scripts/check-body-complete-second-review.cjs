const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),b=JSON.parse(fs.readFileSync(path.join(root,'src/content/published.json'))),d=JSON.parse(fs.readFileSync(path.join(root,'content/source/existing-review-decisions.json')));
const {entrySignature}=require('./audit-existing-content.cjs'),{loadTS}=require('./content-tools.cjs'),{exerciseHint}=loadTS('src/content/exercises.ts');
const entries=b.entries.filter(e=>e.categoryIds.includes('legacy-4b726f7070656e'));assert.equal(entries.length,324);assert.equal(new Set(entries.map(e=>e.conceptId)).size,36);let lookups=0;
for(const e of entries){assert.equal(d.secondReviewSignatures[e.entryId],entrySignature(e),'Missing/stale second pass: '+e.entryId);
 for(const language of Object.keys(b.languageVariants)){const peers=entries.filter(p=>p.conceptId===e.conceptId&&p.language===language);assert.equal(peers.length,1,e.entryId+' '+language);const clue=exerciseHint(b,e,language);for(const f of ['hint','vagueHint'])assert.equal(clue?.[f],peers[0][f],e.entryId+' '+language+' '+f);lookups++;}
}
for(const id of ['subject.body.forehead.es','subject.body.eyebrow.es','subject.body.heel.es','subject.body.heel.fr'])assert.equal(entries.find(e=>e.entryId===id).difficulty,'easy');
assert.equal(entries.find(e=>e.entryId==='extension.fr.en.0629').difficulty,'hard');
for(const [id,sig]of Object.entries(d.secondReviewSignatures||{}))assert.equal(entrySignature(b.entries.find(e=>e.entryId===id)),sig);
console.log('PASS: all 324 body entries, 36 concepts on nine languages, '+lookups+' actual native/support lookups, five explicit local level changes; '+Object.keys(d.secondReviewSignatures).length+' total second reviews.');
