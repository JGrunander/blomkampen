const assert=require('node:assert/strict'),s=require('../content/source/danish-90.json'),rows=new Map(s.rows.map(r=>[r.entryId,r]));
function applyDanishReview90(bank){return{...bank,entries:bank.entries.map(e=>{const r=rows.get(e.entryId);if(!r)return e;assert.deepEqual(JSON.parse(JSON.stringify(e)),r.beforeBuildEntry);return r.afterBuildEntry;})};}
function removeDanishReview90(bank){bank.entries=bank.entries.map(e=>rows.get(e.entryId)?.beforeEntry??e);return bank;}
module.exports={applyDanishReview90,removeDanishReview90};
