const fs=require('node:fs'),path=require('node:path');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8')),root=path.join(__dirname,'..');
const po=read(process.argv[2]||path.join(root,'src/content/soundPlay/uk-UA-onset-source-20261125-1146.json')),pd=read(process.argv[3]||path.join(root,'src/content/soundPlay/uk-UA-odd-onset-source-20261125-1146.json'));
const a=read(path.join(root,'src/content/soundPlay/uk-UA-onset-source-20261125-1446.json')),b=read(path.join(root,'src/content/soundPlay/uk-UA-odd-onset-source-20261125-1446.json'));
const key=x=>[...x].map(w=>w.normalize('NFC').toLocaleLowerCase('uk')).sort().join('|');
function verify(a,b){let checks=0;const ok=(v,m)=>{checks++;if(!v)throw Error(m)};
const pair=r=>key([r.prompt,r.answer]), common=r=>key(r.spokenWords.filter(x=>x!==r.answer));
const pairs=new Set([...po.rows.map(pair),...pd.rows.map(common)]),tri=new Set(pd.rows.map(r=>key(r.spokenWords))),targets=new Set(),ids=new Set(),pos=[0,0,0],opos=[0,0,0],phones={};
ok(pairs.size===100&&tri.size===50,'prior union');ok(a.rows.length===50&&b.rows.length===50,'size');ok(a.mode==='onset'&&b.mode==='oddOnset'&&a.locale==='uk-UA'&&b.locale==='uk-UA','mode');
ok(JSON.stringify(a.words)===JSON.stringify(b.words),'metadata');ok(Object.keys(a.words).length===150,'label count');
for(const [k,v] of Object.entries(po.words))ok(JSON.stringify(a.words[k])===JSON.stringify(v),'prior label '+k);
for(const d of [a,b])ok(Object.values(d.acceptance).every(v=>v===false)&&d.acceptance.picturesVerified===false,'gate');
for(let i=0;i<50;i++){const r=a.rows[i],s=b.rows[i],p=a.words[r.prompt],q=a.words[r.answer];ok(r.id==='uk-ua-onset-20261125b-'+String(i+51).padStart(3,'0')&&!ids.has(r.id),'id');ids.add(r.id);
ok(s.id==='uk-ua-odd-onset-20261125b-'+String(i+51).padStart(3,'0')&&!ids.has(s.id),'id odd');ids.add(s.id);
ok(p&&q&&p.phone===q.phone&&r.initialPhone===q.phone,'initial '+r.answer);ok(!po.words[r.answer]&&!targets.has(r.answer)&&q.meaningSv.length>0,'new target');targets.add(r.answer);ok(r.answer!==r.prompt&&!pairs.has(pair(r)),'pair overlap');pairs.add(pair(r));
ok(r.options.length===3&&new Set(r.options).size===3&&r.options.includes(r.answer)&&!r.options.includes(r.prompt),'options');ok(r.options.every(w=>a.words[w])&&r.options.filter(w=>a.words[w].phone===q.phone).length===1,'unique correct');pos[r.options.indexOf(r.answer)]++;phones[q.phone]=(phones[q.phone]||0)+1;
ok(s.spokenWords.length===3&&new Set(s.spokenWords).size===3&&s.spokenWords.includes(s.answer)&&s.spokenWords.includes(r.answer),'odd choices');const other=s.spokenWords.filter(x=>x!==s.answer);ok(other.every(x=>b.words[x].phone===s.sharedInitialPhone)&&s.sharedInitialPhone===q.phone&&b.words[s.answer].phone===s.answerInitialPhone&&s.answerInitialPhone!==s.sharedInitialPhone,'odd sound');
ok(!pairs.has(common(s))&&!tri.has(key(s.spokenWords)),'odd overlap');pairs.add(common(s));tri.add(key(s.spokenWords));opos[s.spokenWords.indexOf(s.answer)]++;ok(s.explanation.includes(s.answer)&&other.every(x=>s.explanation.includes(x)),'explanation');ok(r.playable===false&&s.playable===false&&r.nativeSpeechApproved===false&&s.nativeSpeechApproved===false,'row gate');
ok(r.difficulty==='easy'&&s.difficulty==='medium','level');
}
ok(pairs.size===200&&tri.size===100&&targets.size===50,'union');ok(Object.values(phones).length===10&&Object.values(phones).every(n=>n===5),'phoneme distribution');ok(pos.join(',')==='17,17,16'&&opos.join(',')==='16,17,17','placement');
return {checks,pairs:pairs.size,oddTriples:tri.size,newLabels:targets.size,pos,opos};}
const result=verify(a,b);
const ms=[(x,y)=>x.rows[0].answer=po.rows[0].answer,(x,y)=>x.rows[0].options=[x.rows[0].answer,x.rows[1].answer,'сова'],(x,y)=>y.rows[0].answer=y.rows[0].spokenWords[2],(x,y)=>y.rows[1].spokenWords=y.rows[0].spokenWords,(x,y)=>x.rows[0].id=x.rows[1].id,(x,y)=>x.acceptance.playable=true,(x,y)=>y.rows[0].sharedInitialPhone='z',(x,y)=>x.rows[0].difficulty='hard',(x,y)=>x.words[x.rows[0].answer].phone='z'];
let rejected=0;for(const m of ms){const x=JSON.parse(JSON.stringify(a)),y=JSON.parse(JSON.stringify(b));m(x,y);try{verify(x,y)}catch{rejected++}}if(rejected!==ms.length)throw Error('mutation accepted');console.log(JSON.stringify({...result,rejected}));
