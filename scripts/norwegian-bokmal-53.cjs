const assert=require('node:assert/strict'),source=require('../content/source/norwegian-bokmal-53.json');
function applyTenseSupport(bank){let count=0;const rows=new Map(source.entries.map(r=>[r.entryId,r]));
 const entries=bank.entries.map(e=>{const r=rows.get(e.entryId);if(!r)return e;count++;
 assert.equal(e.acceptedAnswers[0],r.expectedAnswer);assert.equal(e.hint,r.expectedHint);assert.equal(e.vagueHint,r.expectedVagueHint);assert.ok(!e.hintTranslations?.nb);
 return {...e,hintTranslations:{...e.hintTranslations,nb:{hint:r.hint,vagueHint:r.vagueHint}}};});assert.equal(count,39);return require('./norwegian-bokmal-54.cjs').applyDistinctVocabulary({...bank,entries});
}module.exports={applyTenseSupport};
