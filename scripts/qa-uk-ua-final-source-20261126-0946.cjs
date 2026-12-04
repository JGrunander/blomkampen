const fs=require('node:fs');const crypto=require('node:crypto');
function audit(s,prev){
let checks=0;const ok=(v,m)=>{if(!v)throw Error(m);checks++};const norm=x=>x.normalize("NFC").toLowerCase();const key=(a,b)=>[norm(a),norm(b)].sort().join("|");const p=v=>v?.phone||v?.finalPhone||v?.finalSound;
ok(s.schemaVersion===1&&s.locale==="uk-UA"&&s.mode==="finalSound"&&s.workstream==="sound-play","scope");ok(s.rows.length===50,"size");ok(Object.values(s.acceptance).every(x=>x===false),"acceptance");ok(prev.length===4,"prior count");
const cues=new Set(),pairs=new Set(),ids=new Set(),priorWords=new Set();for(const b of prev){ok(b.data.locale==="uk-UA"&&b.data.rows.length===50,"prior");Object.keys(b.data.words).forEach(x=>priorWords.add(x));for(const r of b.data.rows){cues.add(norm(r.cue||r.prompt));pairs.add(key(r.cue||r.prompt,r.answer));ids.add(r.id)}}
ok(cues.size===200&&pairs.size===200&&ids.size===200,"prior union");const positions=[0,0,0],classes={};
for(const [i,r] of s.rows.entries()){
ok(r.id===`uk-UA-final-20261126-0946-${201+i}`&&!ids.has(r.id),"id");ids.add(r.id);
ok(!cues.has(norm(r.cue)),"cue duplicate");cues.add(norm(r.cue));
ok(r.cue!==r.answer&&!pairs.has(key(r.cue,r.answer)),"unordered pair duplicate");pairs.add(key(r.cue,r.answer));
ok(r.options.length===3&&new Set(r.options).size===3&&r.options.includes(r.answer)&&!r.options.includes(r.cue),"options");
ok([r.cue,...r.options].every(x=>priorWords.has(x)&&s.words[x]?.meaningSv&&p(s.words[x])&&x===x.normalize("NFC")),"word metadata");
ok(r.phone===p(s.words[r.cue])&&r.phone===p(s.words[r.answer]),"final phoneme");
ok(r.options.filter(x=>p(s.words[x])===r.phone).length===1,"unique phonological answer");
ok(r.difficulty==="medium"&&typeof r.editorialNote==="string","editorial");
positions[r.options.indexOf(r.answer)]++;classes[r.phone]=(classes[r.phone]||0)+1;
}
ok(positions.join()==="17,17,16","position balance");ok(cues.size===250&&ids.size===250&&pairs.size===250,"union");ok(Object.keys(classes).length===9,"phoneme diversity");return {checks,totalPairs:pairs.size,totalCues:cues.size,positions,classes};
}
function mutations(s,p){let rejected=0;for(const m of [c=>c.rows[0].answer=c.rows[0].options[1],c=>c.rows[0].cue="мак",c=>c.rows[0].id=c.rows[1].id,c=>c.rows[0].options[1]=c.rows[0].answer,c=>c.words[c.rows[0].answer].phone="z",c=>c.rows[0].phone="z",c=>c.acceptance.playable=true,c=>c.rows.pop()]){const c=JSON.parse(JSON.stringify(s));m(c);try{audit(c,p)}catch{rejected++}}if(rejected!==8)throw Error("mutation check");return rejected}
const s=JSON.parse(fs.readFileSync('src/content/soundPlay/uk-UA-final-source-20261126-0946.json','utf8'));
const p=s.priorSource.map(x=>{const b=fs.readFileSync(x.path);const h=crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');if(h!==x.blob)throw Error('Pinned dependency changed: '+x.path);return {...x,data:JSON.parse(b.toString('utf8'))};});
console.log(JSON.stringify({...audit(s,p),rejected:mutations(s,p)}));
