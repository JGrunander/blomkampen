const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),b=JSON.parse(fs.readFileSync(path.join(root,'src/content/published.json'))),d=JSON.parse(fs.readFileSync(path.join(root,'content/source/existing-review-decisions.json')));
const {entrySignature}=require('./audit-existing-content.cjs'),{loadTS}=require('./content-tools.cjs'),{exerciseHint}=loadTS('src/content/exercises.ts');
const entries=b.entries.filter(e=>e.categoryIds.includes('nature')),all=new Map(b.entries.map(e=>[e.entryId,e]));assert.equal(entries.length,410);
const variants=entries.filter(e=>e.supportCluesFromEntryId),ordinary=entries.filter(e=>!e.supportCluesFromEntryId);assert.equal(variants.length,5);assert.equal(ordinary.length,405);assert.equal(new Set(ordinary.map(e=>e.conceptId)).size,45);
let lookups=0;
for(const e of entries){assert.equal(d.secondReviewSignatures[e.entryId],entrySignature(e),'Missing/stale second pass: '+e.entryId);
 for(const language of Object.keys(b.languageVariants)){
  const meaning=e.supportCluesFromEntryId?all.get(e.supportCluesFromEntryId):e;assert(meaning,'Missing variant meaning');
  const peers=language===e.language?[e]:ordinary.filter(p=>p.conceptId===meaning.conceptId&&p.language===language);assert.equal(peers.length,1,e.entryId+' '+language);
  const clue=exerciseHint(b,e,language);for(const f of ['hint','vagueHint'])assert.equal(clue?.[f],peers[0][f],'Stale nature support: '+e.entryId+' '+language+' '+f);lookups++;
 }
}
for(const id of ['legacy.sv.0172','legacy.en.0172','legacy.en.0599','shared.next.0172.de','shared.next.sunflower.de','legacy.en.0596','legacy.sv.0175','shared.expression.full-moon.sv','shared.next.full-moon.de','shared.next.0158.zh-Hans'])assert.equal(all.get(id).difficulty,'hard','Local level: '+id);
assert.equal(all.get('legacy.en.0163').supportCluesFromEntryId,'legacy.en.0178');assert.equal(all.get('legacy.sr.0163').supportCluesFromEntryId,'legacy.sr.0178');assert.equal(all.get('extension.fr.en.0163').supportCluesFromEntryId,'extension.fr.sv.0178');
// The retained term has a documented direct-radiation meaning, not a forced rename.
assert.equal(all.get('extension.fr.en.0595').displayWord,'ensoleillement');
for(const [id,sig]of Object.entries(d.secondReviewSignatures||{}))assert.equal(entrySignature(all.get(id)),sig,'Stale independent review: '+id);
console.log('PASS: all 410 nature entries (45 nine-language concepts plus five variants), '+lookups+' actual native/support lookups; ten local level corrections and '+Object.keys(d.secondReviewSignatures).length+' total independent second reviews.');
