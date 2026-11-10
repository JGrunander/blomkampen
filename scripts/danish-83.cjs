const assert=require('node:assert/strict'),s=require('../content/source/danish-83.json'),patches=new Map(s.patches.map(r=>[r.entryId,r]));
function applyDanishReview83(bank){return{...bank,entries:bank.entries.map(e=>{const p=patches.get(e.entryId);if(!p)return e;assert.deepEqual(JSON.parse(JSON.stringify(e)),p.beforeBuildEntry);return p.afterBuildEntry;})};}
function removeDanishReview83(bank){bank.entries=bank.entries.map(e=>patches.get(e.entryId)?.beforeEntry??e);return bank;}
function removeDanishReviewLevels83(levels){for(const r of s.rows)if(r.beforeLevel.level!==r.afterLevel.level)levels.da[r.entryId]=r.beforeLevel;return levels;}
module.exports={applyDanishReview83,removeDanishReview83,removeDanishReviewLevels83};
