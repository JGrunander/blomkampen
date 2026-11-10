const s=require('../content/source/danish-77.json');
function removeDanishBeginnerLevels77(levels){for(const p of s.levelChanges)levels.da[p.entryId]=p.before;return levels;}
module.exports={removeDanishBeginnerLevels77};
