const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),b=JSON.parse(fs.readFileSync(path.join(root,'src/content/published.json'))),d=JSON.parse(fs.readFileSync(path.join(root,'content/source/existing-review-decisions.json')));
const {entrySignature}=require('./audit-existing-content.cjs'),{loadTS}=require('./content-tools.cjs'),{exerciseHint}=loadTS('src/content/exercises.ts');
const keys=['foot','mouth','nose','hair','arm','leg','tummy','finger','toe','head','knee','elbow'];let lookups=0;
for(const key of keys){const entries=b.entries.filter(e=>e.conceptId==='subject.body.'+key);assert.equal(entries.length,9);
 for(const e of entries){assert.equal(d.secondReviewSignatures[e.entryId],entrySignature(e));assert.equal(e.difficulty,'easy');
  for(const language of Object.keys(b.languageVariants)){const peers=entries.filter(p=>p.language===language);assert.equal(peers.length,1);const clue=exerciseHint(b,e,language);for(const f of ['hint','vagueHint'])assert.equal(clue?.[f],peers[0][f],e.entryId+' '+language+' '+f);lookups++;}
 }
}
console.log('PASS: 108 body entries, 972 actual native/support clue lookups, current independent second-pass signatures.');
