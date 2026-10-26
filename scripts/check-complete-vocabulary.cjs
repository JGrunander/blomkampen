const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {root,readBank,assertValid,loadTS}=require('./content-tools.cjs');
const bank=readBank();assertValid(bank);
const published=JSON.parse(fs.readFileSync(path.join(root,'src/content/published.json'),'utf8'));
const {exerciseHint,equivalentEntry}=loadTS('src/content/exercises.ts');
const sourceById=new Map(bank.entries.map(e=>[e.entryId,e]));
const languages=Object.keys(bank.languageVariants);
let checked=0;
for(const entry of published.entries){
 const source=sourceById.get(entry.entryId);assert(source&&source.reviewStatus==='published');
 for(const lang of languages){
  const original=exerciseHint(bank,source,lang),runtime=exerciseHint(published,entry,lang);
  assert(original?.hint,`${entry.entryId}: missing ${lang} support`);
  if(entry.exerciseType!=='grammar-completion')assert(original?.vagueHint,`${entry.entryId}: missing ${lang} indirect support`);
  assert.equal(runtime?.hint,original.hint,`${entry.entryId}: ${lang} direct clue changed in production`);
  assert.equal(runtime?.vagueHint,original.vagueHint,`${entry.entryId}: ${lang} indirect clue changed in production`);
  checked++;
 }
 if(entry.exerciseType.startsWith('swedish-'))for(const lang of languages){
  const peer=equivalentEntry(published,entry,lang);assert(peer);
  assert.equal(peer.requiredMediaId,entry.requiredMediaId);assert.equal(peer.inputAlphabetId,'sv');
 }
}
assert.equal(published.entries.length,bank.entries.filter(e=>e.reviewStatus==='published').length);
console.log(`PASS: ${checked} actual production hint lookups match the editable catalog; all published entries covered, Swedish sign identities preserved, drafts excluded.`);
