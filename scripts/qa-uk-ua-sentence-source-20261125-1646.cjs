const fs=require('node:fs'),path=require('node:path');
const defaults=['1646','1146','1446'].map(s=>path.join(__dirname,'../src/content/soundPlay/uk-UA-sentence-source-20261125-'+s+'.json'));
function verify(b,prior){
 let assertions=0;const ok=(v,m)=>{assertions++;if(!v)throw Error(m)};
 const norm=s=>s.normalize('NFC').toLowerCase().replace(/[’ʼ']/g,"'").replace(/[.!?]+$/,'').trim().replace(/\s+/g,' ');
 const words=new Set(prior.flatMap(x=>x.rows.map(r=>norm(r.sentence)))),ids=new Set(prior.flatMap(x=>x.rows.map(r=>r.id)));
 ok(words.size===100,'prior count');ok(b.rows.length===50,'new count');ok(b.locale==='uk-UA'&&b.mode==='sentence','scope');ok(Object.values(b.acceptance).every(x=>x===false),'acceptance');
 const counts={};
 for(const r of b.rows){const k=norm(r.sentence);ok(!words.has(k),'sentence duplicate');words.add(k);ok(!ids.has(r.id),'ID duplicate');ids.add(r.id);ok(r.spokenWords.every(w=>/^[А-Яа-яІіЇїЄєҐґ’ʼ']+$/u.test(w)),'word segments');ok(r.spokenWords.join(' ')+'.'===r.sentence,'reconstruction');ok(r.expectedCount===r.spokenWords.length,'count');ok(r.expectedCount>=3&&r.expectedCount<=6,'range');ok(r.difficulty===(r.expectedCount<=3?'easy':r.expectedCount<=5?'medium':'hard'),'level');ok(r.unit==='spoken-word'&&r.playable===false&&r.nativeSpeechApproved===false,'row acceptance');counts[r.expectedCount]=(counts[r.expectedCount]||0)+1;}
 return {assertions,union:words.size,counts};
}
function run(b,p){const r=verify(b,p);let rejected=0;for(const mutate of [x=>x.rows.pop(),x=>x.rows[0].sentence=p[0].rows[0].sentence,x=>x.rows[0].expectedCount++,x=>x.rows[0].spokenWords[0]+=' слово',x=>x.rows[0].id=p[0].rows[0].id,x=>x.rows[0].playable=true,x=>x.acceptance.playable=true]){const c=JSON.parse(JSON.stringify(b));mutate(c);try{verify(c,p)}catch{rejected++;continue}throw Error('mutation accepted')}return {...r,rejected}}
if(require.main===module){const f=process.argv.slice(2);const [b,...p]=(f.length?f:defaults).map(p=>JSON.parse(fs.readFileSync(p,'utf8')));console.log(JSON.stringify(run(b,p)))}
module.exports={verify,run};
