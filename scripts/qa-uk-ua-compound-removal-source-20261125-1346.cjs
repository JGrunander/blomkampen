const fs = require('node:fs'), path = require('node:path');
const file=path.join(__dirname,'../src/content/soundPlay/uk-UA-compound-removal-source-20261125-1346.json');
function verify(b){
 let n=0;const ok=(x,m)=>{n++;if(!x)throw Error(m);};
 ok(b.locale==='uk-UA','locale');ok(b.rows.length===50,'count');ok(b.modes.join('|')==='blend|removePart','modes');ok(Object.values(b.acceptance).every(x=>x===false),'acceptance');
 const words=new Set(b.rows.map(r=>r.word)),ids=new Set(),remKeys=new Set(),partKeys=new Set(),bp=[0,0,0],rp=[0,0,0],forms={};ok(words.size===50,'unique target');
 for(const r of b.rows){
  ok(r.word.normalize('NFC')===r.word,'NFC');ok(r.parts.length===2&&r.parts.every(x=>typeof x==='string'&&x.length>0),'parts');
  ok(r.parts.join(r.form==='twoFreeWordsHyphen'?'-':'')===r.word,'surface join');
  ok(['twoFreeWordsHyphen','firstCombiningElement','linkingVowel'].includes(r.form),'form');
  const pair=r.parts.join('|');ok(!partKeys.has(pair),'duplicate parts');partKeys.add(pair);
  forms[r.form]=(forms[r.form]||0)+1;
  ok(r.blend.answer===r.word,'blend target');
  ok(r.blend.options.length===3&&new Set(r.blend.options).size===3&&r.blend.options.includes(r.word),'blend options');
  ok(r.blend.options.every(x=>words.has(x)),'blend labels');
  ok([0,1].includes(r.removal.removeIndex),'remove direction');
  ok(r.form==='twoFreeWordsHyphen'||r.removal.removeIndex===0,'bound stem cannot remain');
  ok(r.removal.removed===r.parts[r.removal.removeIndex],'removed');
  ok(r.removal.answer===r.parts[1-r.removal.removeIndex],'remaining');
  ok(r.removal.options.length===3&&new Set(r.removal.options).size===3&&r.removal.options.includes(r.removal.answer),'removal options');
  ok(!r.removal.options.includes(r.removal.removed),'removed piece as distractor');
  const k=r.word+'|'+r.removal.removeIndex;ok(!remKeys.has(k),'duplicate removal');remKeys.add(k);
  for(const x of [r.blend,r.removal]){ok(!ids.has(x.id),'duplicate ID');ids.add(x.id);ok(['medium','hard'].includes(x.difficulty),'difficulty');}
  ok(Boolean(r.meaningSv&&r.imageBrief&&r.audioReview&&r.imageReview),'editorial notes');
  bp[r.blend.options.indexOf(r.word)]++;rp[r.removal.options.indexOf(r.removal.answer)]++;
 }
 ok(ids.size===100,'ID count');ok(Math.max(...bp)-Math.min(...bp)<=1,'blend positions');ok(Math.max(...rp)-Math.min(...rp)<=1,'removal positions');
 return {assertions:n,forms,bp,rp,uniqueResiduals:new Set(b.rows.map(r=>r.removal.answer)).size,firstRemoved:b.rows.filter(r=>r.removal.removeIndex===0).length};
}
function run(b){
 const good=verify(b);let rejected=0;
 for(const mutate of [x=>x.rows.pop(),x=>x.acceptance.playable=true,x=>x.rows[1].word=x.rows[0].word,x=>x.rows[0].parts[0]='неправильно',x=>x.rows[0].blend.options[0]='invalid',x=>x.rows[20].removal.removeIndex=1,x=>x.rows[0].removal.answer=x.rows[0].removal.removed,x=>x.rows[0].removal.options[0]=x.rows[0].removal.options[1],x=>x.rows[1].blend.id=x.rows[0].blend.id]){
  const c=JSON.parse(JSON.stringify(b));mutate(c);try{verify(c)}catch(e){rejected++;continue}throw Error('Mutation accepted');
 }
 return {...good,rejected};
}
if(require.main===module)console.log(JSON.stringify(run(JSON.parse(fs.readFileSync(file,'utf8')))));
module.exports={verify,run};
