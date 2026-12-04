// Run from repository root after restoring the exact pinned #332 draft dependency if not yet integrated.
const fs=require('node:fs');const crypto=require('node:crypto');
function audit(s,prev){
let count=0;const ok=(x,m)=>{if(!x)throw Error(m);count++};const key=a=>a.map(x=>x.normalize("NFC").toLowerCase()).sort().join("|");
ok(s.locale==="uk-UA"&&s.workstream==="sound-play"&&s.mode==="oddOnset","scope");ok(s.rows.length===50,"count");ok(Object.values(s.acceptance).every(v=>v===false),"acceptance");ok(prev.length===9,"dependencies");
const oldPairs=new Set(),oldTriples=new Set(),ids=new Set();let oldOdd=0;
for(const p of prev){ok(p.data.locale==="uk-UA"&&p.data.rows.length===50,"prior source");for(const r of p.data.rows){ids.add(r.id);const a=p.kind==="onset"?[r.prompt||r.cue,r.answer]:r.spokenWords.filter(w=>w!==r.answer);oldPairs.add(key(a));if(p.kind==="odd-onset"){oldTriples.add(key(r.spokenWords));oldOdd++}}}
const originalOldPairs=oldPairs.size;const newTriples=new Set();const classes={};const positions=[0,0,0];
for(const [i,r] of s.rows.entries()){
const a=r.spokenWords.filter(w=>w!==r.answer),k=key(a),t=key(r.spokenWords);
ok(r.id===`uk-ua-odd-onset-20261126-0946-${201+i}`&&!ids.has(r.id),"id");ids.add(r.id);
ok(r.spokenWords.length===3&&new Set(r.spokenWords).size===3&&a.length===2,"choices");
ok(!oldPairs.has(k),"pair duplicate");oldPairs.add(k);
ok(!oldTriples.has(t)&&!newTriples.has(t),"triple duplicate");newTriples.add(t);
ok(a.every(w=>s.words[w]?.phone===r.sharedInitialPhone),"shared phone");
ok(s.words[r.answer]?.phone===r.answerInitialPhone&&r.answerInitialPhone!==r.sharedInitialPhone,"answer phone");
ok(r.spokenWords.every(w=>s.words[w]?.meaningSv&&w===w.normalize("NFC")),"meaning/NFC");
ok(r.explanation===`${a[0]} і ${a[1]} починаються з однакового звука. ${r.answer} починається з іншого звука.`,"explanation");
ok(r.difficulty==="medium"&&r.playable===false&&r.nativeSpeechApproved===false,"row acceptance");
classes[r.sharedInitialPhone]=(classes[r.sharedInitialPhone]||0)+1;positions[r.spokenWords.indexOf(r.answer)]++;
}
ok(Object.keys(classes).length===10&&Object.values(classes).every(n=>n===5),"class balance");ok(positions.join()==="17,17,16","position balance");ok(oldOdd===200&&oldTriples.size===200,"prior odd coverage");ok(newTriples.size===50,"new triple count");return {checks:count,priorDistinctPairs:originalOldPairs,priorOdd:oldOdd,newOdd:50,positions,classes};
}
function mutationAudit(s,prev){
let rejected=0;for(const change of [s=>s.rows[0].answer=s.rows[0].spokenWords.find(w=>w!==s.rows[0].answer),s=>s.rows[0].sharedInitialPhone="z",s=>s.rows[0].spokenWords[1]=s.rows[0].spokenWords[2],s=>s.rows[1].id=s.rows[0].id,s=>s.acceptance.playable=true,s=>s.rows[0].explanation="bad",s=>s.rows[0].nativeSpeechApproved=true,s=>s.rows.pop()]){const c=JSON.parse(JSON.stringify(s));change(c);try{audit(c,prev)}catch{rejected++}}if(rejected!==8)throw Error("mutations");return rejected;
}
const s=JSON.parse(fs.readFileSync('src/content/soundPlay/uk-UA-odd-onset-source-20261126-0946.json','utf8'));
const prev=s.priorSources.map(p=>{const b=fs.readFileSync(p.path);const h=crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');if(h!==p.blob)throw Error('Pinned dependency changed: '+p.path);return {...p,data:JSON.parse(b.toString('utf8'))};});
console.log(JSON.stringify({...audit(s,prev),rejected:mutationAudit(s,prev)}));
