const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),b=JSON.parse(fs.readFileSync(path.join(root,'src/content/published.json'))),d=JSON.parse(fs.readFileSync(path.join(root,'content/source/existing-review-decisions.json')));
const {entrySignature}=require('./audit-existing-content.cjs'),{loadTS}=require('./content-tools.cjs'),{exerciseHint}=loadTS('src/content/exercises.ts');
const concepts=['core.apple','core.banana','legacy.sv.0089','legacy.sv.0090','legacy.sv.0091','core.bread','core.cheese','core.milk','core.egg','legacy.sv.0096','legacy.sv.0097','core.soup','core.rice','legacy.sv.0100','legacy.sv.0101','legacy.sv.0102','legacy.sv.0103','legacy.sv.0104','legacy.sv.0105','legacy.sv.0106','legacy.sv.0107','legacy.sv.0108','legacy.sv.0109','legacy.sv.0110','legacy.sv.0111','legacy.sv.0112','legacy.sv.0113','legacy.sv.0114','legacy.sv.0115','legacy.sv.0116','core.carrot','core.potato'];
const entries=b.entries.filter(e=>e.categoryIds.includes('food')&&concepts.includes(e.conceptId));assert.equal(entries.length,288);let lookups=0;
for(const concept of concepts){const peers=entries.filter(e=>e.conceptId===concept);assert.equal(peers.length,9,concept);
 for(const e of peers){assert.equal(d.secondReviewSignatures[e.entryId],entrySignature(e),'Missing/stale second review: '+e.entryId);
  for(const language of Object.keys(b.languageVariants)){const native=peers.filter(p=>p.language===language);assert.equal(native.length,1);const clue=exerciseHint(b,e,language);for(const f of ['hint','vagueHint'])assert.equal(clue?.[f],native[0][f],'Stale reviewed food support: '+e.entryId+' '+language+' '+f);lookups++;}
 }
}
for(const id of ['legacy.en.0091','extension.fr.sv.0091','shared.food.legacy.sv.0101.es','legacy.en.0109','legacy.en.0116','core.potato.fr','core.potato.de','core.carrot.es'])assert.equal(entries.find(e=>e.entryId===id).difficulty,'hard');
for(const [id,sig]of Object.entries(d.secondReviewSignatures||{}))assert.equal(entrySignature(b.entries.find(e=>e.entryId===id)),sig);
console.log('PASS: 288 food entries / 32 concepts on nine languages, '+lookups+' actual native/support lookups, eight local level changes; '+Object.keys(d.secondReviewSignatures).length+' total independent second reviews.');
