const assert=require('node:assert/strict'),s=require('../content/source/danish-94.json'),ids=new Set(s.rows.map(r=>r.entry.entryId));
function applyDanishTV94(bank){for(const r of s.rows){assert.ok(!bank.entries.some(e=>e.entryId===r.entry.entryId));assert.ok(!bank.entries.some(e=>e.language==='da'&&e.acceptedAnswers.includes(r.entry.displayWord)));}return {...bank,entries:[...bank.entries,...s.rows.map(r=>r.entry)]};}
function removeDanishTV94(bank){bank.entries=bank.entries.filter(e=>!ids.has(e.entryId));return bank;}
function removeDanishTVLevels94(levels){for(const id of ids)delete levels.da[id];return levels;}
module.exports={applyDanishTV94,removeDanishTV94,removeDanishTVLevels94};
