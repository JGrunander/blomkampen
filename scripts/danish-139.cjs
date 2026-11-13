const assert=require('node:assert/strict'),s=require('../content/source/danish-139.json');
function apply(bank){for(const r of s.rows){const e=bank.entries.find(e=>e.entryId===r.entryId);assert(e&&e.language==='da'&&e.partOfSpeech==='verb');assert.deepEqual({hint:e.hint,vagueHint:e.vagueHint},r.before);e.hint=r.after.hint;e.vagueHint=r.after.vagueHint;}return bank;}
module.exports={apply};
