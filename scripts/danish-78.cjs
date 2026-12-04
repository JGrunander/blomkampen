const assert=require('node:assert/strict'),s=require('../content/source/danish-78.json'),ids=new Set(s.rows.map(r=>r.entry.entryId));
function applyDanishVocabulary78(bank){for(const r of s.rows){assert.ok(!bank.entries.some(e=>e.entryId===r.entry.entryId));assert.ok(!bank.entries.some(e=>e.language==='da'&&e.acceptedAnswers.includes(r.entry.displayWord)));}return{...bank,entries:[...bank.entries,...s.rows.map(r=>r.entry)]};}
function removeDanishVocabulary78(bank){bank.entries=bank.entries.filter(e=>!ids.has(e.entryId));return bank;}
function removeDanishVocabularyLevels78(levels){for(const id of ids)delete levels.da[id];return levels;}
module.exports={applyDanishVocabulary78,removeDanishVocabulary78,removeDanishVocabularyLevels78};
