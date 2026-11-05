const fs=require('node:fs');
const assert=require('node:assert/strict');
const {loadTS}=require('./content-tools.cjs');
const {exerciseHint}=loadTS('src/content/exercises.ts');
const id='geo.country.AD.fi';
const hint='Pieni valtio Pyreneillä Ranskan ja Espanjan välissä.';
const vagueHint='Tämän vuoristomaan rajanaapureina on kaksi paljon suurempaa valtiota.';
const path='src/content/reviews/grammar-foundation.json';
const bank=JSON.parse(fs.readFileSync('src/content/published.json','utf8'));
const entry=bank.entries.find(e=>e.entryId===id);
assert.equal(entry.acceptedAnswers[0],'ANDORRA');
if(process.argv[2]==='apply'){
 assert.equal(entry.hint,'Minkä maan pääkaupunki on Andorra la Vella?');
 const review=JSON.parse(fs.readFileSync(path,'utf8'));
 const old=review.patches[id];if(old)assert.equal(old.expectedAnswer,'ANDORRA');
 review.patches[id]={expectedAnswer:'ANDORRA',changes:{...old?.changes,hint,vagueHint}};
 fs.writeFileSync(path,JSON.stringify(review,null,2)+'\n');
}else{
 const resolved=exerciseHint(bank,entry,'fi');
 assert.equal(resolved.hint,hint);assert.equal(resolved.vagueHint,vagueHint);
 assert.ok(!JSON.stringify({hint,vagueHint}).toUpperCase().includes('ANDORRA'));
 const before=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));
 const restored=structuredClone(bank);const e=restored.entries.find(e=>e.entryId===id);
 const old=before.entries.find(e=>e.entryId===id);e.hint=old.hint;e.vagueHint=old.vagueHint;
 assert.deepEqual(restored,before,'Unrelated content changed');
 console.log('Andorra Finnish clue leak removed; all other content preserved.');
}
