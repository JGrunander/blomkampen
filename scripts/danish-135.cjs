const assert=require('node:assert/strict'),s=require('../content/source/danish-135.json');
function apply(bank){for(const r of s.rows){assert(!bank.entries.some(e=>e.entryId===r.entry.entryId));assert(!bank.entries.some(e=>e.language==='da'&&e.lyricPrompt===r.entry.lyricPrompt));bank.entries.push(r.entry);}return bank;}
module.exports={apply};
