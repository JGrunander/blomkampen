const fs=require('node:fs');const crypto=require('node:crypto');
function audit(s,prev){
let checks=0;const ok=(v,m)=>{if(!v)throw Error(m);checks++};const n=x=>x.normalize("NFC").toLowerCase().replace(/\u0301/g,"").replace(/[’ʼ]/g,"'");const k=(a,b)=>[n(a),n(b)].sort().join("|");const canon=x=>x.replace(/ɔ/g,"o").replace(/ɛ/g,"e");
ok(s.schemaVersion===1&&s.locale==="uk-UA"&&s.mode==="rhyme"&&s.workstream==="sound-play","scope");ok(s.rows.length===50,"size "+s.rows.length);ok(Object.values(s.acceptance).every(x=>x===false),"acceptance");ok(prev.length===5,"prior");
const cues=new Set(),pairs=new Set(),ids=new Set();for(const p of prev){ok(p.data.locale==="uk-UA"&&p.data.rows.length===50,"prior size");for(const row of p.data.rows){cues.add(n(row.cue||row.prompt));pairs.add(k(row.cue||row.prompt,row.answer));ids.add(row.id)}}
ok(cues.size===250&&ids.size===250&&pairs.size===250,"prior union");let positions=[0,0,0];
for(const [i,row] of s.rows.entries()){
ok(row.id===`uk-UA-rhyme-20261126-day-${251+i}`&&!ids.has(row.id),"id");ids.add(row.id);
ok(!cues.has(n(row.cue)),"cue duplicate "+row.cue);cues.add(n(row.cue));ok(row.cue!==row.answer&&!pairs.has(k(row.cue,row.answer)),"pair duplicate "+row.cue+"/"+row.answer);pairs.add(k(row.cue,row.answer));
ok(row.options.length===3&&new Set(row.options).size===3&&row.options.includes(row.answer)&&!row.options.includes(row.cue),"options");
ok([row.cue,...row.options].every(x=>s.words[x]?.meaningSv&&s.words[x]?.rhyme&&n(s.words[x].stressed)===n(x)&&(s.words[x].stressed.match(/\u0301/g)||[]).length===1),"metadata");
ok(canon(row.rhyme)===canon(s.words[row.cue].rhyme)&&canon(row.rhyme)===canon(s.words[row.answer].rhyme),"rhyme");ok(row.options.filter(x=>canon(s.words[x].rhyme)===canon(row.rhyme)).length===1,"unique rhyme");ok(row.difficulty==="medium"&&row.editorialNote.length>10,"editorial");positions[row.options.indexOf(row.answer)]++;
}ok(positions.join()==="17,17,16","positions");ok(cues.size===300&&pairs.size===300&&ids.size===300,"union");return {checks,cues:cues.size,pairs:pairs.size,positions};}
function mutations(s,p){let rejected=0;for(const m of [c=>c.rows[0].answer=c.rows[0].options.find(x=>x!==c.rows[0].answer),c=>c.rows[0].cue="мак",c=>c.rows[0].id=c.rows[1].id,c=>c.rows[0].options[1]=c.rows[0].options[0],c=>c.words[c.rows[0].answer].rhyme="u",c=>c.words[c.rows[0].cue].stressed="bad",c=>c.acceptance.playable=true,c=>c.rows.pop()]){const c=JSON.parse(JSON.stringify(s));m(c);try{audit(c,p)}catch{rejected++}}if(rejected!==8)throw Error("mutations "+rejected);return rejected}
const s=JSON.parse(fs.readFileSync("src/content/soundPlay/uk-UA-rhyme-source-20261126-251-300.json",'utf8'));
const p=s.priorSource.map(x=>{const b=fs.readFileSync(x.path);const h=crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');if(h!==x.blob)throw Error('Pinned dependency changed: '+x.path);return {...x,data:JSON.parse(b.toString('utf8'))};});
console.log(JSON.stringify({...audit(s,p),rejected:mutations(s,p)}));
