'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const data=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/source/icelandic24-food-hints-nb-de-es-20261122.json'),'utf8'));
const singulars=["EPLI","BANANI","APPELSÍNA","PERA","SÍTRÓNA","PLÓMA","FERSKJA","VATNSMELÓNA","VÍNBER","GULRÓT","TÓMATUR","AGÚRKA","PAPRIKA","HVÍTLAUKUR","LAUKUR","SVEPPUR","KARTAFLA","GLAS"];
const plurals=["EPLI","BANANAR","APPELSÍNUR","PERUR","SÍTRÓNUR","PLÓMUR","FERSKJUR","VATNSMELÓNUR","VÍNBER","GULRÆTUR","TÓMATAR","AGÚRKUR","PAPRIKUR","HVÍTLAUKAR","LAUKAR","SVEPPIR","KARTÖFLUR","GLÖS"];
const concepts=["food.plural.epli","food.plural.banani","food.plural.appelsína","food.plural.pera","food.plural.sítróna","food.plural.plóma","food.plural.ferskja","food.plural.vatnsmelóna","food.plural.vínber","food.plural.gulrót","food.plural.tómatur","food.plural.agúrka","food.plural.paprika","food.plural.hvítlaukur","food.plural.laukur","food.plural.sveppur","food.plural.kartafla","food.plural.glas"];
test('54 pairs in three languages remain source-only and join 18 exact forms',()=>{
assert.equal(data.stage,'draft-not-runtime');assert.equal(data.newSourceExercises,0);assert.equal(data.newPlayableEntries,0);assert.equal(data.newPublishedEntries,0);assert.equal(data.newHintPairs,54);assert.equal(data.newHintFormulations,108);assert.equal(data.rows.length,18);
const ids=new Set(),phrases=new Set();for(let i=0;i<18;i++){const r=data.rows[i];assert.equal(r.singular,singulars[i]);assert.equal(r.plural,plurals[i]);assert.equal(r.conceptId,concepts[i]);assert.ok(!ids.has(r.sourceEntryId));ids.add(r.sourceEntryId);assert.deepEqual(Object.keys(r.hints).sort(),['de','es','nb']);for(const locale of ['nb','de','es']){const h=r.hints[locale];assert.ok(h.direct.length>34);assert.ok(h.vague.length>34);assert.notEqual(h.direct,h.vague);for(const s of [h.direct,h.vague]){assert.equal(s.trim(),s);assert.ok(!s.toLocaleUpperCase().includes(r.plural));assert.ok(!phrases.has(s));phrases.add(s);}}}assert.equal(phrases.size,108);
});
test('source PR #100 matching preimage when available',()=>{const f=path.join(__dirname,'../content/source/icelandic-24-food-plurals-20261122.json');if(!fs.existsSync(f))return;const parent=JSON.parse(fs.readFileSync(f,'utf8'));assert.equal(parent.rows.length,18);for(let i=0;i<18;i++){assert.equal(parent.rows[i].entryId,data.rows[i].sourceEntryId);assert.equal(parent.rows[i].conceptId,data.rows[i].conceptId);assert.equal(parent.rows[i].singular,data.rows[i].singular);assert.equal(parent.rows[i].displayWord,data.rows[i].plural);}});
