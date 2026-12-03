'use strict';
const fs = require('node:fs');
const path = require('node:path');
const norm = s => s.normalize('NFC').toLowerCase().replace(/[’ʼ]/g,"'");
function audit(bank, prior) {
 let checks=0;
 function ck(test, label) { checks++; if(!test) throw Error(label); }
 ck(bank.locale==='uk-UA' && bank.mode==='syllables' && bank.workstream==='sound-play','scope');
 ck(bank.acceptance.playable===false && bank.acceptance.nativeSpeechApproved===false && bank.acceptance.actualAudioVerified===false && bank.acceptance.physicalIPadVerified===false,'acceptance');
 ck(bank.rows.length===100 && prior.length===2 && prior.every(x=>x.rows.length===50),'size');
 const seen=new Set(prior.flatMap(x=>x.rows.map(y=>norm(y.word))));
 ck(seen.size===100,'prior union');
 const ids=new Set(prior.flatMap(x=>x.rows.map(y=>y.id)));
 const counts={};
 for(const [i,x] of bank.rows.entries()){
  ck(x.id==='uk-ua-clap-20261125c-'+(101+i) && !ids.has(x.id),'id '+i); ids.add(x.id);
  ck(typeof x.word==='string' && /^[а-щьюяєіїґ']+$/u.test(x.word),'word '+i);
  ck(!seen.has(norm(x.word)) && norm(x.word)!=='огірок','duplicate '+i); seen.add(norm(x.word));
  ck(Array.isArray(x.clapParts) && x.clapParts.join('')===x.word,'partition '+i);
  ck(x.clapParts.length===x.expectedCount && x.expectedCount>=1 && x.expectedCount<=4,'count '+i);
  ck(x.clapParts.every(p=>(p.match(/[аеєиіїоуюя]/g)||[]).length===1),'vowel sanity '+i);
  ck(x.unit==='syllable' && x.playable===false && x.nativeSpeechApproved===false,'row acceptance '+i);
  ck(typeof x.meaningSv==='string' && x.meaningSv.length>1,'gloss '+i);
  ck(x.difficulty===(x.expectedCount<=2?'easy':x.expectedCount===3?'medium':'hard'),'difficulty '+i);
  counts[x.expectedCount]=(counts[x.expectedCount]||0)+1;
 }
 ck(seen.size===200,'union');
 ck(JSON.stringify(counts)===JSON.stringify({1:14,2:51,3:32,4:3}),'distribution');
 return {checks,counts,union:seen.size};
}
function negative(bank, prior){
 const mutations=[b=>b.rows[0].expectedCount++,b=>b.rows[1].word=b.rows[0].word,b=>b.rows[2].word=prior[0].rows[0].word,b=>b.rows[3].clapParts=[''],b=>b.rows[4].playable=true,b=>b.acceptance.actualAudioVerified=true,b=>b.rows[5].id=b.rows[0].id,b=>b.rows[6].difficulty='hard'];
 for(const mutate of mutations){ const copy=JSON.parse(JSON.stringify(bank)); mutate(copy); let rejected=false;try{audit(copy,prior)}catch{rejected=true} if(!rejected)throw Error('mutation accepted'); }
 return mutations.length;
}
module.exports={audit,negative};
if(require.main===module){
 const bank=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../src/content/soundPlay/uk-UA-syllable-source-20261125-1746.json'),'utf8'));
 const prior=bank.priorSources.map(p=>JSON.parse(fs.readFileSync(path.resolve(__dirname,'..',p.path),'utf8')));
 console.log(JSON.stringify({...audit(bank,prior),negative:negative(bank,prior)}));
}
