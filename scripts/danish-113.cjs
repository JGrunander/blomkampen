const assert=require('node:assert/strict'),s=require('../content/source/danish-113.json'),ids=new Set(s.rows.map(r=>r.entry.entryId));
function apply113(b){for(const r of s.rows)assert.ok(!b.entries.some(e=>e.entryId===r.entry.entryId||e.language==='da'&&e.lyricPrompt===r.entry.lyricPrompt));return {...b,entries:[...b.entries,...s.rows.map(r=>r.entry)]};}
function remove113(b){b=require('./danish-115.cjs').remove(b);b.entries=b.entries.filter(e=>!ids.has(e.entryId));return b;}
function removeLevels113(l){l=require('./danish-116.cjs').removeLevels(l);for(const id of ids)delete l.da[id];return l;}
module.exports={apply113,remove113,removeLevels113};
