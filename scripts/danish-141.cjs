const assert=require('node:assert/strict'),s=require('../content/source/danish-141.json');
function apply(bank){for(const r of s.rows){const e=bank.entries.find(e=>e.entryId===r.entryId);assert(e&&e.language==='da'&&e.partOfSpeech==='verb');assert.deepEqual(e.hintTranslations[r.locale],r.before);e.hintTranslations[r.locale]={...r.after};}return bank;}
module.exports={apply};
