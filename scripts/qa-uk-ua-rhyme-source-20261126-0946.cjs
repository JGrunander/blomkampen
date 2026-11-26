const fs=require('node:fs');const crypto=require('node:crypto');
function audit(s,prev){
let checks=0;const ok=(v,m)=>{if(!v)throw Error(m);checks++};const norm=x=>x.normalize("NFC").toLowerCase();const key=(a,b)=>[norm(a),norm(b)].sort().join("|");const canon=x=>x.replace(/ɔ/g,"o").replace(/ɛ/g,"e");
ok(s.schemaVersion===1&&s.locale==="uk-UA"&&s.mode==="rhyme"&&s.workstream==="sound-play","scope");ok(s.rows.length===50,"size");ok(Object.values(s.acceptance).every(x=>x===false),"acceptance");ok(prev.length===4,"prior count");
const cues=new Set(),pairs=new Set(),ids=new Set();for(const p of prev){ok(p.data.locale==="uk-UA"&&p.data.rows.length===50,"prior");for(const r of p.data.rows){cues.add(norm(r.cue||r.prompt));pairs.add(key(r.cue||r.prompt,r.answer));ids.add(r.id)}}
ok(cues.size===200&&ids.size===200,"prior unique cues and ids");const priorPairCount=pairs.size;let positions=[0,0,0];
for(const [i,r] of s.rows.entries()){
ok(r.id===`uk-UA-rhyme-20261126-0946-${201+i}`&&!ids.has(r.id),"id");ids.add(r.id);
ok(!cues.has(norm(r.cue)),"cue duplicate");cues.add(norm(r.cue));
ok(r.cue!==r.answer&&!pairs.has(key(r.cue,r.answer)),"pair duplicate");pairs.add(key(r.cue,r.answer));
ok(r.options.length===3&&new Set(r.options).size===3&&r.options.includes(r.answer)&&!r.options.includes(r.cue),"options");
const w=s.words;ok([r.cue,...r.options].every(x=>w[x]?.meaningSv&&w[x]?.rhyme&&w[x]?.stressed&&norm(w[x].stressed.replace(/\u0301/g,""))===norm(x)),"word stress metadata");
ok(r.rhyme===w[r.cue].rhyme&&canon(w[r.cue].rhyme)===canon(w[r.answer].rhyme),"rhyme");
ok(r.options.filter(x=>canon(w[x].rhyme)===canon(w[r.cue].rhyme)).length===1,"unique phonological answer");
ok(r.difficulty==="medium"&&typeof r.editorialNote==="string","editorial");
positions[r.options.indexOf(r.answer)]++;
}
ok(positions.join()==="17,17,16","position balance");ok(cues.size===250&&ids.size===250,"union");ok(pairs.size===priorPairCount+50,"new unordered pairs");return {checks,priorPairCount,totalPairs:pairs.size,totalCues:cues.size,positions};
}
function mutations(s,p){let rejected=0;for(const m of [c=>c.rows[0].answer=c.rows[0].options[1],c=>c.rows[0].cue="мак",c=>c.rows[0].id=c.rows[1].id,c=>c.rows[0].options[1]=c.rows[0].answer,c=>c.words[c.rows[0].answer].rhyme="u",c=>c.words[c.rows[0].cue].stressed="bad",c=>c.acceptance.playable=true,c=>c.rows.pop()]){const c=JSON.parse(JSON.stringify(s));m(c);try{audit(c,p)}catch{rejected++}}if(rejected!==8)throw Error("mutation check");return rejected}
const s=JSON.parse(fs.readFileSync('src/content/soundPlay/uk-UA-rhyme-source-20261126-0946.json','utf8'));
const p=s.priorSource.map(x=>{const b=fs.readFileSync(x.path);const h=crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');if(h!==x.blob)throw Error('Pinned dependency changed: '+x.path);return {...x,data:JSON.parse(b.toString('utf8'))};});
console.log(JSON.stringify({...audit(s,p),rejected:mutations(s,p)}));
