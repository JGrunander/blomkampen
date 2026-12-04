const assert=require('node:assert/strict'),s=require('../content/source/norwegian-bokmal-57.json');
function applyContextSupport(bank){const rows=new Map(s.entries.map(r=>[r.entryId,r]));let count=0;
 const entries=bank.entries.map(e=>{const r=rows.get(e.entryId);if(!r)return e;count++;
 assert.equal(e.acceptedAnswers[0],r.expectedAnswer);assert.equal(e.hint,r.expectedHint);assert.equal(e.vagueHint,r.expectedVagueHint);assert.ok(!e.hintTranslations?.nb);
 return {...e,hintTranslations:{...e.hintTranslations,nb:{hint:r.hint,vagueHint:r.vagueHint}}};});assert.equal(count,14);return require('./norwegian-bokmal-58.cjs').applyNorwegianFormats({...bank,entries});
}module.exports={applyContextSupport};
