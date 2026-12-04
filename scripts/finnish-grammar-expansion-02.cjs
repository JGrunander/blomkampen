const assert=require('node:assert/strict'),source=require('../content/source/finnish-grammar-expansion-02.json');
const ids=new Set(source.rows.map(r=>r.entry.entryId));
function applyFinnishGrammarExpansion02(bank){for(const r of source.rows){assert.ok(!bank.entries.some(e=>e.entryId===r.entry.entryId));assert.ok(!bank.entries.some(e=>e.language==='fi'&&e.exercisePrompt===r.entry.exercisePrompt));}return{...bank,entries:[...bank.entries,...source.rows.map(r=>r.entry)]};}
function removeFinnishGrammarExpansion02(bank){bank.entries=bank.entries.filter(e=>!ids.has(e.entryId));return bank;}
function removeFinnishGrammarLevels02(levels){for(const id of ids)delete levels.fi[id];return levels;}
module.exports={applyFinnishGrammarExpansion02,removeFinnishGrammarExpansion02,removeFinnishGrammarLevels02};
