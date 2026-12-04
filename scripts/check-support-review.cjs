const assert=require('node:assert/strict');
const {applyCorrections}=require('./review-existing-content.cjs');
const bank=()=>({entries:[{entryId:'test',conceptId:'test-meaning',language:'en',displayWord:'SLEPT',reviewStatus:'published',hint:'English past tense.',vagueHint:'Night context.',hintTranslations:{sv:{hint:'Svensk instruktion till ett engelskt dåtidsord.',vagueHint:'Tidigare nattkontext.'},de:{hint:'Keep German direct.',vagueHint:'Keep German indirect.'}}}],categories:[],languageVariants:{en:{},sv:{},de:{}}});
const correction={entryId:'test',conceptId:'test-meaning',displayWord:'SLEPT',hintTranslations:{sv:{hint:'Engelska, dåtid: befann sig i sömn.',vagueHint:'Engelska, dåtid. Last night the baby ___ peacefully.'}}};
const good=bank();applyCorrections(good,[correction]);
assert.deepEqual(good.entries[0].hintTranslations.sv,correction.hintTranslations.sv);
assert.deepEqual(good.entries[0].hintTranslations.de,bank().entries[0].hintTranslations.de,'Unmentioned support languages must survive');
assert.equal(good.entries[0].language,'en');assert.equal(good.entries[0].displayWord,'SLEPT');assert.equal(applyCorrections(good,[correction]),0);
for(const bad of [null,[],{xx:{hint:'Unknown',vagueHint:'Other'}},{en:{hint:'Native',vagueHint:'Other'}},{sv:{hint:'Missing second'}},{sv:{hint:' ',vagueHint:'Other'}},{sv:{hint:'Same',vagueHint:'Same'}},{sv:{hint:'Valid',vagueHint:'Other',extra:'Unexpected'}},{sv:'text'}]){
 const b=bank(),before=structuredClone(b);
 assert.throws(()=>applyCorrections(b,[{...correction,hint:'Would change',hintTranslations:bad}]),/support clues/);
 assert.deepEqual(b,before,'A rejected support-language patch must leave every field untouched');
}
const b=bank(),before=structuredClone(b);
assert.throws(()=>applyCorrections(b,[{...correction,hint:'Would change'}, {...correction,entryId:'missing'}]),/no longer matches/);
assert.deepEqual(b,before,'The whole patch set must validate before mutation');
console.log('PASS: independent target language, preservation of untouched support languages, idempotency, and atomic rejection of malformed support-language patches.');
// These signatures supplement the existing native-entry signatures. A changed
// translated instruction must lose its own reviewed status as well.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
function verifySupportSignatures(published,decisions){
 const entries=new Map(published.entries.map(e=>[e.entryId,e]));let count=0;
 const vocabulary=new Set(['vocabulary','character-vocabulary','kana-reading','hangul-vocabulary','country-map']);
 for(const [entryId,languages]of Object.entries(decisions.reviewedSupportSignatures||{})){
  const e=entries.get(entryId);assert(e,'Missing reviewed support target: '+entryId);
  for(const [language,signature]of Object.entries(languages)){
   assert(language!==e.language&&Object.hasOwn(published.languageVariants,language),'Invalid reviewed support language');
   let clue=e.hintTranslations?.[language];
   if(!clue&&e.translationEntryIds?.[language])clue=entries.get(e.translationEntryIds[language]);
   if(!clue){
    const peers=published.entries.filter(t=>t.conceptId===e.conceptId&&t.language===language&&((e.exerciseKey||t.exerciseKey)?Boolean(e.exerciseKey)&&e.exerciseKey===t.exerciseKey:vocabulary.has(e.exerciseType)&&vocabulary.has(t.exerciseType)));
    const level=peers.filter(t=>t.difficulty===e.difficulty);clue=level.length===1?level[0]:peers.length===1?peers[0]:null;
   }
   assert(clue?.hint?.trim()&&clue?.vagueHint?.trim(),'Missing reviewed support pair: '+entryId+' '+language);
   const actual=crypto.createHash('sha256').update(JSON.stringify([clue.hint,clue.vagueHint])).digest('hex');
   assert.equal(actual,signature,'Changed reviewed support pair: '+entryId+' '+language);count++;
  }
 }
 return count;
}
const root=path.resolve(__dirname,'..');
const published=JSON.parse(fs.readFileSync(path.join(root,'src/content/published.json'),'utf8'));
const decisions=JSON.parse(fs.readFileSync(path.join(root,'content/source/existing-review-decisions.json'),'utf8'));
const count=verifySupportSignatures(published,decisions);assert(count>0,'Expected reviewed support pairs');
const changed=structuredClone(published);const firstId=Object.keys(decisions.reviewedSupportSignatures)[0];const firstLanguage=Object.keys(decisions.reviewedSupportSignatures[firstId])[0];
const changedEntry=changed.entries.find(e=>e.entryId===firstId);
changedEntry.hintTranslations={...changedEntry.hintTranslations,[firstLanguage]:{hint:'Changed support meaning',vagueHint:'Changed support context'}};
assert.throws(()=>verifySupportSignatures(changed,decisions),/Changed reviewed support pair/);
console.log('PASS: '+count+' reviewed support-language signatures match; a changed support instruction is rejected.');
