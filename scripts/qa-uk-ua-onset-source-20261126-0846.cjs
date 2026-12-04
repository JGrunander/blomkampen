'use strict';
const fs=require('node:fs'),crypto=require('node:crypto');
function audit(s,prev){
let checks=0;const ck=(v,l)=>{if(!v)throw Error(l);checks++};const n=x=>x.normalize("NFC").toLowerCase().replace(/[’ʼ]/g,"'");const k=(a,b)=>[n(a),n(b)].sort().join("|");
ck(s.locale==="uk-UA"&&s.mode==="onset"&&s.workstream==="sound-play","scope");ck(s.rows.length===50&&prev.length===8&&prev.every(x=>x.data.rows.length===50),"size");ck(Object.values(s.acceptance).every(v=>v===false),"acceptance");
const ids=new Set(),pairs=new Set(),prompts=new Set();let onset=0;for(const x of prev){for(const r of x.data.rows){ids.add(r.id);if(x.kind==="onset"){const cue=r.prompt||r.cue;prompts.add(n(cue));pairs.add(k(cue,r.answer));onset++}else{pairs.add(k(...r.spokenWords.filter(w=>w!==r.answer)))}}}
ck(ids.size===400&&pairs.size===400&&prompts.size===150&&onset===200,"prior union");const pos=[0,0,0],groups={};
for(const [i,r] of s.rows.entries()){
ck(r.id===`uk-ua-onset-20261126a-${201+i}`&&!ids.has(r.id),"id");ids.add(r.id);ck(!prompts.has(n(r.prompt))&&!pairs.has(k(r.prompt,r.answer)),"duplicate including reversed/odd");prompts.add(n(r.prompt));pairs.add(k(r.prompt,r.answer));
ck(n(r.prompt)!==n(r.answer),"same prompt and answer");ck(r.options.length===3&&new Set(r.options.map(n)).size===3&&!r.options.includes(r.prompt)&&r.options.includes(r.answer),"options");ck(s.words[r.prompt]?.phone===r.initialPhone&&s.words[r.answer]?.phone===r.initialPhone,"phoneme");ck(r.options.filter(w=>s.words[w]?.phone===r.initialPhone).length===1&&r.options.every(w=>typeof s.words[w]?.meaningSv==="string"&&typeof s.words[w]?.phone==="string"),"distractors");ck(r.difficulty==="easy"&&r.playable===false&&r.nativeSpeechApproved===false,"row acceptance");pos[r.options.indexOf(r.answer)]++;groups[r.initialPhone]=(groups[r.initialPhone]||0)+1;
}
ck(ids.size===450&&pairs.size===450&&prompts.size===200,"union");ck(pos.join()==="17,17,16","positions");ck(Object.keys(groups).length===10&&Object.values(groups).every(x=>x===5),"groups");ck(s.correctedPairs.length===15,"revision");return {checks,pairs:pairs.size,prompts:prompts.size,pos,groups};
}
function negative(s,p){const mm=[x=>x.rows[0].answer=x.rows[0].options[1],x=>x.rows[1].prompt=p[0].data.rows[0].prompt,x=>x.rows[2].options[0]=x.rows[2].options[1],x=>x.rows[3].id=x.rows[0].id,x=>x.rows[4].playable=true,x=>x.acceptance.nativeSpeechApproved=true,x=>x.words[x.rows[5].answer].phone="invalid",x=>x.rows[6].nativeSpeechApproved=true,x=>{let r=x.rows.find(y=>y.prompt==="мавпа");r.options[r.options.indexOf(r.answer)]="малина";r.answer="малина"},x=>{let r=x.rows.find(y=>y.prompt==="пиріг");r.options[r.options.indexOf(r.answer)]="парасоля";r.answer="парасоля"}];let rejected=0;for(const m of mm){const c=JSON.parse(JSON.stringify(s));m(c);try{audit(c,p)}catch{rejected++}}if(rejected!==mm.length)throw Error("mutation accepted");return rejected}
const s=JSON.parse(fs.readFileSync('src/content/soundPlay/uk-UA-onset-source-20261126-0846.json','utf8'));
const p=s.priorSources.map(x=>{const b=fs.readFileSync(x.path);const h=crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');if(h!==x.sha)throw Error('Pinned dependency changed: '+x.path);return {...x,data:JSON.parse(b.toString('utf8'))};});
console.log(JSON.stringify({...audit(s,p),negative:negative(s,p)}));
