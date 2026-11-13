const assert=require('node:assert/strict'),s=require('../content/source/danish-137.json');
function apply(bank){for(const r of s.rows){const e=bank.entries.find(e=>e.entryId===r.entryId);assert(e);const before=r.locale==='da'?{hint:e.hint,vagueHint:e.vagueHint}:e.hintTranslations[r.locale];assert.deepEqual(before,r.before);if(r.locale==='da'){e.hint=r.after.hint;e.vagueHint=r.after.vagueHint;}else e.hintTranslations[r.locale]={...r.after};}return bank;}
module.exports={apply};
