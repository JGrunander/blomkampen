'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const d=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/source/icelandic24-food-hints-sr-fr-fi-da-20261123.json'),'utf8'));
const expectedIds=["is.ordinary.24.01","is.ordinary.24.02","is.ordinary.24.03","is.ordinary.24.04","is.ordinary.24.05","is.ordinary.24.06","is.ordinary.24.07","is.ordinary.24.08","is.ordinary.24.09","is.ordinary.24.10","is.ordinary.24.11","is.ordinary.24.12","is.ordinary.24.13","is.ordinary.24.14","is.ordinary.24.15","is.ordinary.24.16","is.ordinary.24.17","is.ordinary.24.18"];
const expectedConcepts=["food.plural.epli","food.plural.banani","food.plural.appelsína","food.plural.pera","food.plural.sítróna","food.plural.plóma","food.plural.ferskja","food.plural.vatnsmelóna","food.plural.vínber","food.plural.gulrót","food.plural.tómatur","food.plural.agúrka","food.plural.paprika","food.plural.hvítlaukur","food.plural.laukur","food.plural.sveppur","food.plural.kartafla","food.plural.glas"];
const expectedPlurals=["EPLI","BANANAR","APPELSÍNUR","PERUR","SÍTRÓNUR","PLÓMUR","FERSKJUR","VATNSMELÓNUR","VÍNBER","GULRÆTUR","TÓMATAR","AGÚRKUR","PAPRIKUR","HVÍTLAUKAR","LAUKAR","SVEPPIR","KARTÖFLUR","GLÖS"];
const locales=['sr','fr','fi','da'];
function validate(x){
 assert.equal(x.stage,'draft-not-runtime');assert.equal(x.owner,':16');assert.equal(x.newSourceExercises,0);assert.equal(x.newPlayableEntries,0);assert.equal(x.newPublishedEntries,0);assert.equal(x.newHintPairs,72);assert.equal(x.newHintFormulations,144);assert.equal(x.rows.length,18);
 const all=new Set(), ids=new Set();
 for(let i=0;i<18;i++){
  const r=x.rows[i];assert.equal(r.sourceEntryId,expectedIds[i]);assert.equal(r.conceptId,expectedConcepts[i]);assert.equal(r.plural,expectedPlurals[i]);assert.equal(r.exerciseType,'grammar-plural');assert.ok(!ids.has(r.sourceEntryId));ids.add(r.sourceEntryId);assert.deepEqual(Object.keys(r.hints).sort(),[...locales].sort());
  for(const l of locales){const h=r.hints[l];assert.ok(h.direct.length>35);assert.ok(h.vague.length>35);assert.notEqual(h.direct,h.vague);for(const s of [h.direct,h.vague]){assert.equal(s.trim(),s);assert.ok(!s.toLocaleUpperCase().includes(r.plural));assert.ok(!all.has(s));all.add(s)}}
 }
 assert.equal(all.size,144);return true;
}
test('72 source-only independent hint pairs cover exact 18 concept ids',()=>validate(d));
test('source version is pinned and no old hint locale is overwritten',()=>{assert.equal(d.sourceBlobSha,'29800acaedc7f9f1e30165516947b3fdbcf5c06f');assert.equal(d.precedingHintBlobSha,'43af29087bc293d7704b2307e4d55bc9781cee65');assert.deepEqual(Object.keys(d.hintPairsByLocale).sort(),[...locales].sort());});
test('negative mutation: exact answer disclosure is rejected',()=>{const c=structuredClone(d);c.rows[0].hints.fr.direct+=' '+c.rows[0].plural;assert.throws(()=>validate(c))});
test('negative mutation: duplicate id is rejected',()=>{const c=structuredClone(d);c.rows[1].sourceEntryId=c.rows[0].sourceEntryId;assert.throws(()=>validate(c))});
test('negative mutation: duplicated phrasing is rejected',()=>{const c=structuredClone(d);c.rows[0].hints.fr.vague=c.rows[1].hints.fr.vague;assert.throws(()=>validate(c))});
test('source parent matches when checked out together',()=>{const f=path.join(__dirname,'../content/source/icelandic-24-food-plurals-20261122.json');if(!fs.existsSync(f))return;const p=JSON.parse(fs.readFileSync(f,'utf8'));assert.equal(p.rows.length,18);p.rows.forEach((r,i)=>{assert.equal(r.entryId,d.rows[i].sourceEntryId);assert.equal(r.conceptId,d.rows[i].conceptId);assert.equal(r.displayWord,d.rows[i].plural)});});
