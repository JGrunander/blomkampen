const assert=require('node:assert/strict'),s=require('../content/source/danish-158.json');
function apply(bank){for(const r of s.rows.filter(r=>JSON.stringify(r.before)!==JSON.stringify(r.after))){const e=bank.entries.find(e=>e.entryId===r.entryId);assert(e&&e.language==='da'&&e.displayWord===r.answer&&e.partOfSpeech==='verbal-expression');assert.deepEqual(e.hintTranslations[r.locale],r.before);e.hintTranslations[r.locale]={...r.after};}return bank;}
module.exports={apply};
