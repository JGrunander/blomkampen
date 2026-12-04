const assert=require('node:assert/strict'),s=require('../content/source/danish-93.json');
function applyDanishLinks93(bank){return{...bank,entries:bank.entries.map(e=>{const r=s.rows.find(r=>r.beforeEntry.entryId===e.entryId);if(!r)return e;for(const k of Object.keys(r.beforeEntry))if(k!=='hintTranslations')assert.deepEqual(e[k],r.beforeEntry[k]);return {...e,translationEntryIds:r.afterEntry.translationEntryIds};})};}
function removeDanishLinks93(bank){bank.entries=bank.entries.map(e=>{const r=s.rows.find(r=>r.afterEntry.entryId===e.entryId);return r?{...e,translationEntryIds:r.beforeEntry.translationEntryIds}:e;});return bank;}
module.exports={applyDanishLinks93,removeDanishLinks93};
