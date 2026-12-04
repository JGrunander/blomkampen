const assert=require('node:assert/strict'),s=require('../content/source/danish-95.json');
function applyDanishContext95(bank){return {...bank,entries:bank.entries.map(e=>{const r=s.rows.find(r=>r.entryId===e.entryId);if(!r)return e;assert.equal(e.translationEntryIds.da,r.beforeDanishTarget);return {...e,translationEntryIds:{...e.translationEntryIds,da:r.afterDanishTarget},hintTranslations:{...e.hintTranslations,da:r.afterDanishPair}};})};}
function removeDanishContext95(bank){bank.entries=bank.entries.map(e=>{const r=s.rows.find(r=>r.entryId===e.entryId);return r?{...e,translationEntryIds:{...e.translationEntryIds,da:r.beforeDanishTarget},hintTranslations:{...e.hintTranslations,da:r.beforeDanishPair}}:e;});return bank;}
module.exports={applyDanishContext95,removeDanishContext95};
