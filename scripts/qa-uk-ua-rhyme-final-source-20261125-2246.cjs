const fs=require('node:fs');
const assert=require('node:assert/strict');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const key=(a,b)=>[a,b].sort().join('|');
let n=0;const check=(v,m)=>{assert.ok(v,m);n++};
for(const mode of ['rhyme','final']){
 const d=read('src/content/soundPlay/uk-UA-'+mode+'-source-20261125-2246.json');
 const prop=mode==='rhyme'?'rhyme':'phone';
 const old=d.priorSource.flatMap(x=>read(x.path).rows);
 const seen=new Set(old.map(r=>key(r.cue,r.answer))),cues=new Set(old.map(r=>r.cue)),ids=new Set(old.map(r=>r.id));
 check(old.length===150,'previous rows');check(d.rows.length===50,'new rows');
 check(Object.values(d.acceptance).every(x=>x===false),'unactivated');
 const pos=[0,0,0];
 for(const [w,a] of Object.entries(d.words)){
  check(a.stressed.replace(/\u0301/g,'')===w,'stress spelling '+w);check((a.stressed.match(/\u0301/g)||[]).length===1,'one stress '+w);check(!!a.meaningSv&&!!a[prop],'word annotation '+w);
 }
 for(const r of d.rows){
  check(!ids.has(r.id),'id');check(!seen.has(key(r.cue,r.answer)),'duplicate pair');check(!cues.has(r.cue),'duplicate cue');check(r.cue!==r.answer,'distinct cue');check(r.options.length===3&&new Set(r.options).size===3,'options');check(!r.options.includes(r.cue),'no cue among options');check(d.words[r.cue][prop]===r[prop],'cue class');check(d.words[r.answer][prop]===r[prop],'answer class');check(r.options.filter(w=>d.words[w][prop]===r[prop]).length===1,'unique correct');check(r.options.includes(r.answer),'answer present');
  pos[r.options.indexOf(r.answer)]++;seen.add(key(r.cue,r.answer));cues.add(r.cue);ids.add(r.id);
 }
 check(seen.size===200,'union pairs');check(cues.size===200,'union cues');check(pos.join(',')==='17,17,16','balanced positions');
}
console.log('PASS '+n+' structural assertions; not native, audio or runtime acceptance');
