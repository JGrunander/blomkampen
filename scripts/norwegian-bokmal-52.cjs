const assert=require('node:assert/strict');
const source=require('../content/source/norwegian-bokmal-52.json');
function applyNativeAgreement(bank){
 const rows=new Map(source.entries.map(r=>[r.entryId,r]));let count=0;
 const entries=bank.entries.map(e=>{const r=rows.get(e.entryId);if(!r)return e;count++;
 assert.equal(e.acceptedAnswers[0],r.expectedAnswer);assert.equal(e.vagueHint,r.expectedVagueHint);
 assert.ok(!r.vagueHint.toUpperCase().includes(r.expectedAnswer),r.entryId+' answer leak');
 return {...e,vagueHint:r.vagueHint};});assert.equal(count,22);return require('./norwegian-bokmal-53.cjs').applyTenseSupport({...bank,entries});
}module.exports={applyNativeAgreement};
