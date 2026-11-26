'use strict';
const fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict');
const d=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/source/icelandic-23-support-sr-de-20261122.json'),'utf8'));
a.equal(d.stage,'source-only-draft-not-runtime');a.equal(d.publishedEntries,0);a.equal(d.newWordEntries,0);
a.equal(d.rows.length,16);a.equal(d.additionalHintPairs,32);
a.equal(new Set(d.rows.map(r=>r.entryId)).size,16);
a.equal(new Set(d.rows.map(r=>r.conceptId)).size,16);
for(const r of d.rows){a.deepEqual(Object.keys(r.translations),['sr','de']);for(const l of ['sr','de']){const p=r.translations[l];a.ok(p.hint.length>25);a.ok(p.vagueHint.length>25);a.notEqual(p.hint,p.vagueHint);a.ok(!p.hint.toLocaleUpperCase().includes(r.displayWord));a.ok(!p.vagueHint.toLocaleUpperCase().includes(r.displayWord));}}
console.log('OK: 16 linked Icelandic concepts, 32 Serbian/German hint pairs; source-only, not playable');
