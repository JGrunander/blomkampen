const fs=require('node:fs');
const assert=require('node:assert/strict');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const bank=JSON.parse(fs.readFileSync(path.join(root,'src/content/catalog.json'),'utf8'));
const entries=bank.entries.filter(e=>e.reviewStatus==='published');
const replacements=new Map(require('./review-existing-content.cjs').readCorrections(root).filter(c=>c.replacementDisplayWord).map(c=>[c.entryId,c.replacementDisplayWord]));
const rows=fs.readFileSync(path.join(root,'content/source/shared-food-next.psv'),'utf8').split('\n').filter(s=>s&&!s.startsWith('#')).map(s=>s.split('|'));
assert.equal(rows.length,39);
for(const row of rows){
 const sv=entries.filter(e=>e.language==='sv'&&e.displayWord===row[0]&&e.categoryIds.includes('food'));
 assert.equal(sv.length,1);
 const peers=entries.filter(e=>e.conceptId===sv[0].conceptId);
 assert.equal(peers.length,9);
 assert.deepEqual(peers.map(e=>e.language).sort(),Object.keys(bank.languageVariants).sort());
 for(const e of peers){
  assert.equal(Object.keys(e.hintTranslations).length,8);
  for(const p of peers.filter(p=>p!==e))assert.deepEqual(e.hintTranslations[p.language],{hint:p.hint,vagueHint:p.vagueHint});
  for(const [lang,id] of Object.entries(e.translationEntryIds))assert(peers.some(p=>p.entryId===id&&p.language===lang));
 }
 for(const [lang,index] of [['en',1],['sr',2],['de',3],['es',4],['zh-Hans',5],['ja',7],['ko',8]]){const entry=peers.find(e=>e.language===lang);assert.equal(entry.displayWord,replacements.get(entry.entryId)??row[index]);}
}
console.log('PASS: 39 food meanings × 9 languages, source words, reciprocal hints and translation links.');
