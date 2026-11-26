'use strict';
const fs=require('node:fs');const path=require('node:path');const crypto=require('node:crypto');
function audit(bank,prior){
 let checks=0;const ck=(v,label)=>{checks++;if(!v)throw Error(label)};
 const norm=s=>s.normalize("NFC").toLowerCase().replace(/[’ʼ]/g,"'");
 ck(bank.locale==="uk-UA"&&bank.mode==="syllables"&&bank.workstream==="sound-play","scope");
 ck(bank.rows.length===50&&prior.length===3&&prior.map(x=>x.rows.length).join(",")==="50,50,100","size");
 ck(Object.values(bank.acceptance).every(v=>v===false),"acceptance");
 const seen=new Set(prior.flatMap(x=>x.rows.map(y=>norm(y.word)))),ids=new Set(prior.flatMap(x=>x.rows.map(y=>y.id))),counts={};
 ck(seen.size===200&&ids.size===200,"prior union");
 for(const [i,x] of bank.rows.entries()){
 ck(x.id===`uk-ua-clap-20261126a-${201+i}`&&!ids.has(x.id),"id "+i);ids.add(x.id);
 ck(/^[а-щьюяєіїґ]+$/u.test(x.word),"word "+i);
 ck(!seen.has(norm(x.word)),"duplicate "+i);seen.add(norm(x.word));
 ck(Array.isArray(x.clapParts)&&x.clapParts.join("")===x.word,"partition "+i);
 ck(x.clapParts.length===x.expectedCount&&x.expectedCount>=1&&x.expectedCount<=4,"count "+i);
 ck(x.clapParts.every(p=>(p.match(/[аеєиіїоуюя]/g)||[]).length===1),"secondary vowel sanity "+i);
 ck(x.unit==="syllable"&&x.playable===false&&x.nativeSpeechApproved===false,"row status "+i);
 ck(typeof x.meaningSv==="string"&&x.meaningSv.trim().length>1,"gloss "+i);
 ck(x.difficulty===(x.expectedCount<=2?"easy":x.expectedCount===3?"medium":"hard"),"level "+i);
 counts[x.expectedCount]=(counts[x.expectedCount]||0)+1;
 }
 ck(seen.size===250&&ids.size===250,"union");
 ck(JSON.stringify(counts)===JSON.stringify({1:10,2:20,3:15,4:5}),"distribution");
 return {checks,counts,union:seen.size};
}
function negative(bank,prior){
 const muts=[b=>b.rows[0].expectedCount++,b=>b.rows[1].word=b.rows[0].word,b=>b.rows[2].word=prior[0].rows[0].word,b=>b.rows[3].clapParts=[""],b=>b.rows[4].playable=true,b=>b.acceptance.actualAudioVerified=true,b=>b.rows[5].id=b.rows[0].id,b=>b.rows[6].difficulty="hard",b=>b.rows[7].nativeSpeechApproved=true];
 for(const mutate of muts){const b=JSON.parse(JSON.stringify(bank));mutate(b);let rejected=false;try{audit(b,prior)}catch{rejected=true}if(!rejected)throw Error("mutation accepted");}return muts.length;
}
module.exports={audit,negative};
if(require.main===module){const root=path.resolve(__dirname,'..');const bank=JSON.parse(fs.readFileSync(path.join(root,"src/content/soundPlay/uk-UA-syllable-source-20261126-0846.json"),'utf8'));const prior=bank.priorSources.map(p=>{const buf=fs.readFileSync(path.join(root,p.path));const actual=crypto.createHash('sha1').update('blob '+buf.length+'\0').update(buf).digest('hex');if(actual!==p.sha)throw Error('prior blob changed '+p.path);return JSON.parse(buf.toString('utf8'));});console.log(JSON.stringify({...audit(bank,prior),negative:negative(bank,prior)}));}
