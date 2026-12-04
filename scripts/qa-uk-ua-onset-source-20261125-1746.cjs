'use strict';
const fs=require('node:fs'),path=require('node:path');
const pair=(a,b)=>[a.normalize('NFC'),b.normalize('NFC')].sort().join('|');
function audit(bank,prior){
 let checks=0; function ck(x,label){checks++;if(!x)throw Error(label);}
 ck(bank.locale==='uk-UA'&&bank.mode==='onset'&&bank.workstream==='sound-play','scope');
 ck(bank.rows.length===50&&prior.length===4&&prior.every(x=>x.rows.length===50),'size');
 ck(Object.values(bank.acceptance).every(x=>x===false),'acceptance');
 const prev=prior.filter(x=>x.mode==='onset').flatMap(x=>x.rows);
 const seen=new Set(prev.map(x=>pair(x.prompt,x.answer)));
 const ids=new Set(prior.flatMap(x=>x.rows.map(y=>y.id)));
 const answers=new Set(prev.map(x=>x.answer));
 const oddPairs=new Set(prior.filter(x=>x.mode==='oddOnset'||x.mode==='odd-onset').flatMap(x=>x.rows.map(y=>pair(...y.spokenWords.filter(w=>w!==y.answer)))));
 ck(seen.size===100,'prior pair union');
 const phones={},slots=[0,0,0];
 for(const [i,x] of bank.rows.entries()){
  ck(x.id==='uk-ua-onset-20261125c-'+(101+i)&&!ids.has(x.id),'id');ids.add(x.id);
  const key=pair(x.prompt,x.answer);
  ck(!seen.has(key)&&!oddPairs.has(key)&&!answers.has(x.answer),'overlap '+i);seen.add(key);answers.add(x.answer);
  ck(x.prompt!==x.answer&&bank.words[x.prompt]?.phone===x.initialPhone&&bank.words[x.answer]?.phone===x.initialPhone,'pair phone '+i);
  ck(x.options.length===3&&new Set(x.options).size===3&&x.options.includes(x.answer)&&!x.options.includes(x.prompt),'options '+i);
  ck(x.options.filter(w=>bank.words[w]?.phone===x.initialPhone).length===1,'unique answer '+i);
  ck(x.options.every(w=>bank.words[w]?.meaningSv)&&bank.words[x.prompt]?.meaningSv,'labels '+i);
  ck(x.options.filter(w=>w!==x.answer).every(w=>bank.words[w].phone!==x.initialPhone),'distractors '+i);
  ck(x.playable===false&&x.nativeSpeechApproved===false,'row acceptance');
  phones[x.initialPhone]=(phones[x.initialPhone]||0)+1;slots[x.options.indexOf(x.answer)]++;
 }
 ck(seen.size===150,'union');
 ck(Object.keys(phones).length===10&&Object.values(phones).every(n=>n===5),'coverage');
 ck(slots.join(',')==='17,17,16','slots');
 return {checks,phones,slots,union:seen.size,priorOddPairs:oddPairs.size};
}
function negative(bank,prior){
 const muts=[b=>b.rows[0].answer=b.rows[0].prompt,b=>b.rows[1].options=[b.rows[1].answer,b.rows[1].answer,'банан'],b=>b.words[b.rows[2].options.find(w=>w!==b.rows[2].answer)].phone=b.rows[2].initialPhone,b=>b.rows[3].playable=true,b=>b.acceptance.picturesVerified=true,b=>b.rows[4].id=b.rows[0].id,b=>b.rows[5].answer=prior[0].rows[0].answer];
 for(const mutate of muts){const copy=JSON.parse(JSON.stringify(bank));mutate(copy);let rejected=false;try{audit(copy,prior)}catch{rejected=true}if(!rejected)throw Error('mutation accepted');}return muts.length;
}
module.exports={audit,negative};
if(require.main===module){const b=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../src/content/soundPlay/uk-UA-onset-source-20261125-1746.json'),'utf8'));const prior=b.priorSources.map(x=>JSON.parse(fs.readFileSync(path.resolve(__dirname,'..',x.path),'utf8')));console.log(JSON.stringify({...audit(b,prior),negative:negative(b,prior)}));}
