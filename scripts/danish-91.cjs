const assert=require('node:assert/strict'),s=require('../content/source/danish-91.json'),ids=new Set(s.rows.map(r=>r.entry.entryId));
function applyDanishSemantic91(bank){for(const r of s.rows){assert.ok(!bank.entries.some(e=>e.entryId===r.entry.entryId));const same=bank.entries.filter(e=>e.language==='da'&&e.acceptedAnswers.includes(r.entry.displayWord));assert.ok(!same.length||(r.entry.displayWord==='KLIPPE'&&same.every(e=>e.partOfSpeech==='noun')),'duplicate lexical context '+r.entry.displayWord);}return{...bank,entries:[...bank.entries,...s.rows.map(r=>r.entry)]};}
function removeDanishSemantic91(bank){bank.entries=bank.entries.filter(e=>!ids.has(e.entryId));return bank;}
function removeDanishSemanticLevels91(levels){for(const id of ids)delete levels.da[id];return levels;}
module.exports={applyDanishSemantic91,removeDanishSemantic91,removeDanishSemanticLevels91};
