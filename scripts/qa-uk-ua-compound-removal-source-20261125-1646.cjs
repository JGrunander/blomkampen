const fs=require('node:fs'),path=require('node:path');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const here=path.join(__dirname,'../src/content/soundPlay/uk-UA-compound-removal-source-20261125-1646.json'),prior=path.join(__dirname,'../src/content/soundPlay/uk-UA-compound-removal-source-20261125-1346.json');
function verify(b,old){
 let assertions=0;const ok=(v,m)=>{assertions++;if(!v)throw Error(m)};
 const norm=x=>x.normalize('NFC').toLowerCase().replace(/[‐‑–—]/g,'-');
 ok(b.locale==='uk-UA'&&b.modes.join('|')==='blend|removePart','locale/modes');
 ok(b.rows.length===50,'count');ok(Object.values(b.acceptance).every(x=>x===false),'acceptance');
 const oldWords=new Set(old.rows.map(r=>norm(r.word))), oldIds=new Set(old.rows.flatMap(r=>[r.blend.id,r.removal.id])), words=new Set(),ids=new Set(),parts=new Set(),rem=new Set(),bp=[0,0,0],rp=[0,0,0];
 const all=new Set([...oldWords,...b.rows.map(r=>norm(r.word))]);
 for(const r of b.rows){
  const w=norm(r.word);ok(!oldWords.has(w)&&!words.has(w),'target overlap');words.add(w);
  ok(r.parts.length===2&&r.parts.every(p=>p&&p===p.normalize('NFC')),'parts');
  ok(['twoFreeWordsHyphen','firstCombiningElement'].includes(r.form),'form');
  ok(r.parts.join(r.form==='twoFreeWordsHyphen'?'-':'')===r.word,'join');
  const pk=r.parts.join('|');ok(!parts.has(pk),'part pair');parts.add(pk);
  ok(r.blend.answer===r.word,'blend answer');
  ok(r.blend.options.length===3&&new Set(r.blend.options.map(norm)).size===3&&r.blend.options.includes(r.word),'blend options');
  ok(r.blend.options.every(x=>all.has(norm(x))),'known compound labels');
  const t=r.removal;ok([0,1].includes(t.removeIndex),'direction');ok(r.form==='twoFreeWordsHyphen'||t.removeIndex===0,'bound residual');
  ok(t.removed===r.parts[t.removeIndex]&&t.answer===r.parts[1-t.removeIndex],'removal exact');
  ok(t.options.length===3&&new Set(t.options.map(norm)).size===3&&t.options.includes(t.answer)&&!t.options.includes(t.removed),'removal options');
  const key=w+'|'+t.removeIndex;ok(!rem.has(key),'removal overlap');rem.add(key);
  for(const e of [r.blend,t]){ok(!oldIds.has(e.id)&&!ids.has(e.id),'ID overlap');ids.add(e.id);ok(e.difficulty==='hard','difficulty');}
  ok(!!(r.meaningSv&&r.imageBrief&&r.audioReview&&r.imageReview),'review notes');
  bp[r.blend.options.indexOf(r.word)]++;rp[t.options.indexOf(t.answer)]++;
 }
 ok(Math.max(...bp)-Math.min(...bp)<=1&&Math.max(...rp)-Math.min(...rp)<=1,'positions');
 return {assertions,newTargets:words.size,unionTargets:oldWords.size+words.size,uniqueResiduals:new Set(b.rows.map(r=>r.removal.answer)).size,bp,rp};
}
function run(b,old){const result=verify(b,old);let rejected=0;for(const mutate of [x=>x.rows.pop(),x=>x.acceptance.playable=true,x=>x.rows[0].word=old.rows[0].word,x=>x.rows[0].parts[0]='wrong',x=>x.rows[0].blend.options[0]='unknown',x=>x.rows.find(r=>r.form==='firstCombiningElement').removal.removeIndex=1,x=>x.rows[0].removal.answer=x.rows[0].removal.removed,x=>x.rows[0].removal.options[0]=x.rows[0].removal.options[1],x=>x.rows[0].blend.id=old.rows[0].blend.id]){let c=JSON.parse(JSON.stringify(b));mutate(c);try{verify(c,old)}catch{rejected++;continue}throw Error('mutation accepted')}return {...result,rejected};}
if(require.main===module)console.log(JSON.stringify(run(read(process.argv[2]||here),read(process.argv[3]||prior))));
module.exports={verify,run};
