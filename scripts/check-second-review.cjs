// Current second-pass coverage is explicit; first-pass signatures are never
// promoted merely because a technical check succeeds.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),b=JSON.parse(fs.readFileSync(path.join(root,'src/content/published.json'))),d=JSON.parse(fs.readFileSync(path.join(root,'content/source/existing-review-decisions.json')));
const {entrySignature}=require('./audit-existing-content.cjs'),{loadTS}=require('./content-tools.cjs'),{exerciseHint}=loadTS('src/content/exercises.ts');
const expected={animals:567,'legacy-46c3a472676572':243,'legacy-4b6cc3a4646572':243};let lookups=0;
for(const [category,count]of Object.entries(expected)){
 const entries=b.entries.filter(e=>e.categoryIds.includes(category));assert.equal(entries.length,count,category);
 for(const e of entries){
  assert.equal(d.secondReviewSignatures?.[e.entryId],entrySignature(e),'Missing/stale second pass: '+e.entryId);
  for(const language of Object.keys(b.languageVariants)){
   const peers=entries.filter(p=>p.conceptId===e.conceptId&&p.language===language);assert.equal(peers.length,1,e.conceptId+' '+language);
   const clue=exerciseHint(b,e,language);for(const f of ['hint','vagueHint'])assert.equal(clue?.[f],peers[0][f],'Stale second-reviewed support: '+e.entryId+' '+language+' '+f);lookups++;
  }
 }
}
for(const [id,signature]of Object.entries(d.secondReviewSignatures||{}))assert.equal(entrySignature(b.entries.find(e=>e.entryId===id)),signature,'Changed second pass: '+id);
console.log('PASS: 1053 entries in three complete second-reviewed categories, '+lookups+' actual native/support lookups; '+Object.keys(d.secondReviewSignatures).length+' total current second-pass signatures.');
