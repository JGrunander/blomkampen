const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),b=JSON.parse(fs.readFileSync(path.join(root,'src/content/published.json'))),d=JSON.parse(fs.readFileSync(path.join(root,'content/source/existing-review-decisions.json')));
const {entrySignature}=require('./audit-existing-content.cjs'),{loadTS}=require('./content-tools.cjs'),{exerciseHint}=loadTS('src/content/exercises.ts');
const groups={'legacy-48616e646c696e676172':225,'legacy-4bc3a46e736c6f72':207};let count=0,lookups=0;
for(const [category,n]of Object.entries(groups)){
 const entries=b.entries.filter(e=>e.categoryIds.includes(category));assert.equal(entries.length,n);
 for(const e of entries){assert.equal(d.secondReviewSignatures[e.entryId],entrySignature(e),'Missing/stale review '+e.entryId);count++;
  for(const language of Object.keys(b.languageVariants)){const peers=entries.filter(p=>p.conceptId===e.conceptId&&p.language===language);assert.equal(peers.length,1,e.conceptId+' '+language);const actual=exerciseHint(b,e,language);for(const f of ['hint','vagueHint'])assert.equal(actual?.[f],peers[0][f],'Stale selected-language clue '+e.entryId+' '+language+' '+f);lookups++;}
 }
}
for(const [id,sig]of Object.entries(d.secondReviewSignatures))assert.equal(entrySignature(b.entries.find(e=>e.entryId===id)),sig,'Stale earlier review '+id);
console.log('PASS: '+count+' action/feeling pairs; '+lookups+' native/support lookups; '+Object.keys(d.secondReviewSignatures).length+' current second reviews.');
