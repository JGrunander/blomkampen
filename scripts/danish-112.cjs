const assert=require('node:assert/strict'),s=require('../content/source/danish-112.json'),ids=new Set(s.rows.map(r=>r.entry.entryId));
function apply112(b){for(const r of s.rows)assert.ok(!b.entries.some(e=>e.entryId===r.entry.entryId||e.language==='da'&&e.lyricPrompt===r.entry.lyricPrompt));return {...b,entries:[...b.entries,...s.rows.map(r=>r.entry)]};}
function remove112(b){b.entries=b.entries.filter(e=>!ids.has(e.entryId));return b;}
function removeLevels112(l){for(const id of ids)delete l.da[id];return l;}
module.exports={apply112,remove112,removeLevels112};
