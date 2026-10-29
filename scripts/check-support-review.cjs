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
