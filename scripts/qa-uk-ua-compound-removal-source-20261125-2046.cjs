const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
const filename='src/content/soundPlay/uk-UA-compound-removal-source-20261125-2046.json';
function verify(b,prior){
 let assertions=0;const ok=(v,m)=>{assertions++;if(!v)throw Error(m)};
 ok(b.locale==='uk-UA','locale');ok(b.modes.join('|')==='blend|removePart','modes');ok(b.rows.length===50,'count');ok(Object.keys(b.acceptance).length===5&&Object.values(b.acceptance).every(v=>v===false),'acceptance');
 ok(prior.length===2&&prior.every(x=>x.locale==='uk-UA'&&x.rows.length===50),'dependencies');
 const old=new Set(prior.flatMap(x=>x.rows.map(r=>r.word))),words=new Set(b.rows.map(r=>r.word)),ids=new Set(prior.flatMap(x=>x.rows.flatMap(r=>[r.blend.id,r.removal.id]))),all=new Set([...old,...words]),bp=[0,0,0],rp=[0,0,0];
 ok(old.size===100,'previous unique');ok(words.size===50&&all.size===150,'unique union');
 for(const r of b.rows){
  ok(r.word===r.word.normalize('NFC')&&!old.has(r.word),'unique NFC target '+r.word);
  ok(r.parts.length===2&&r.parts.every(x=>x.length>0),'parts');
  ok(['twoFreeWordsHyphen','firstCombiningElement','linkingVowel'].includes(r.form),'form');
  ok(r.parts.join(r.form==='twoFreeWordsHyphen'?'-':'')===r.word,'surface join');
  ok(r.blend.answer===r.word,'blend answer');
  ok(r.blend.options.length===3&&new Set(r.blend.options).size===3&&r.blend.options.includes(r.word)&&r.blend.options.every(x=>all.has(x)),'blend options '+r.word);
  ok([0,1].includes(r.removal.removeIndex),'direction');
  ok(r.form==='twoFreeWordsHyphen'||r.removal.removeIndex===0,'bound part remains');
  ok(r.removal.removed===r.parts[r.removal.removeIndex],'removed');
  ok(r.removal.answer===r.parts[1-r.removal.removeIndex],'residual');
  ok(r.removal.options.length===3&&new Set(r.removal.options).size===3&&r.removal.options.includes(r.removal.answer)&&!r.removal.options.includes(r.removal.removed),'removal options '+r.word);
  for(const t of [r.blend,r.removal]){ok(!ids.has(t.id),'id overlap');ids.add(t.id);ok(['medium','hard'].includes(t.difficulty),'difficulty')}
  ok(Boolean(r.meaningSv&&r.imageBrief&&r.audioReview&&r.imageReview),'review notes');
  bp[r.blend.options.indexOf(r.word)]++;rp[r.removal.options.indexOf(r.removal.answer)]++;
 }
 ok(Math.max(...bp)-Math.min(...bp)<=1&&Math.max(...rp)-Math.min(...rp)<=1,'answer positions');
 return {assertions,uniqueTargets:all.size,bp,rp,uniqueResiduals:new Set(b.rows.map(r=>r.removal.answer)).size};
}
function run(b,prior){
 const result=verify(b,prior);let rejected=0;
 for(const mutate of [x=>x.rows.pop(),x=>x.acceptance.playable=true,x=>x.rows[1].word=x.rows[0].word,x=>x.rows[0].parts[0]='помилка',x=>x.rows[0].blend.options[0]='invalid',x=>x.rows[18].removal.removeIndex=1,x=>x.rows[0].removal.answer=x.rows[0].removal.removed,x=>x.rows[0].removal.options[0]=x.rows[0].removal.options[1],x=>x.rows[1].blend.id=x.rows[0].blend.id]){
  const c=JSON.parse(JSON.stringify(b));mutate(c);try{verify(c,prior)}catch(e){rejected++;continue}throw Error('mutation accepted');
 }
 return {...result,rejected};
}
if(require.main===module){const b=JSON.parse(fs.readFileSync(path.join(root,filename),'utf8'));console.log(JSON.stringify(run(b,b.dependencies.map(d=>JSON.parse(fs.readFileSync(path.join(root,d.path),'utf8'))))))}
module.exports={verify,run};
