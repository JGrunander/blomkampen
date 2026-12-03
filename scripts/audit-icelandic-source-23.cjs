'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const b=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/source/icelandic-23.json'),'utf8'));
const alpha=new Set([...'AÁBDÐEÉFGHIÍJKLMNOÓPRSTUÚVXYÝÞÆÖ']);
assert.equal(b.id,'icelandic23');assert.equal(b.publishedEntries,0);assert.equal(b.stage,'ordinary-source-candidate-not-runtime');
assert.equal(b.visibleInLanguageOptions,false);assert.equal(b.rows.length,16);assert.equal(b.stagedEntries,16);
assert.equal(new Set(b.rows.map(r=>r.entryId)).size,16);assert.equal(new Set(b.rows.map(r=>r.displayWord)).size,16);
let pairCount=0;
for(const r of b.rows){
 assert.equal(r.language,'is');assert.equal(r.acceptedAnswers[0],r.displayWord);
 assert.ok([...r.displayWord].every(ch=>alpha.has(ch)),r.displayWord);
 assert.deepEqual(Object.keys(r.hintTranslations).sort(),['en','sv']);
 assert.ok(['easy','medium','hard'].includes(r.level));
 for(const p of [r,...Object.values(r.hintTranslations)]){
  assert.ok(p.hint&&p.vagueHint);assert.notEqual(p.hint,p.vagueHint);
  for(const key of ['hint','vagueHint'])assert.ok(!p[key].toLocaleUpperCase().includes(r.displayWord),r.displayWord+' leaked in '+key);
  pairCount++;
 }
}
assert.equal(pairCount,48);
console.log('Icelandic 23 source-only checks: 16 words; 48 clue pairs; 0 playable entries');
