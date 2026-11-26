const fs=require('node:fs'),path=require('node:path');const root=path.join(__dirname,'..'),file='src/content/soundPlay/uk-UA-sentence-source-20261125-2046.json';
const norm=s=>s.toLowerCase().normalize('NFC').replace(/[’ʼ']/g,"'").replace(/[.!?]+$/,'').replace(/\s+/g,' ').trim();
function verify(b,prior){let assertions=0;const ok=(v,m)=>{assertions++;if(!v)throw Error(m)};
ok(b.locale==='uk-UA'&&b.mode==='sentence'&&b.workstream==='sound-play','scope');
ok(b.rows.length===50,'count');ok(Object.keys(b.acceptance).length===4&&Object.values(b.acceptance).every(x=>x===false),'acceptance');
ok(prior.length===3&&prior.every(x=>x.locale==='uk-UA'&&x.rows.length===50),'prior');
const old=new Set(prior.flatMap(x=>x.rows.map(r=>norm(r.sentence)))),ids=new Set(prior.flatMap(x=>x.rows.map(r=>r.id))),seen=new Set(),counts={};
ok(old.size===150,'prior uniqueness');
for(const r of b.rows){const k=norm(r.sentence);ok(!old.has(k)&&!seen.has(k),'duplicate '+r.sentence);seen.add(k);
ok(!ids.has(r.id),'ID');ids.add(r.id);ok(r.spokenWords.length===r.expectedCount,'explicit count');
ok(r.spokenWords.every(w=>/^[А-Яа-яІіЇїЄєҐґ]+(?:’[А-Яа-яІіЇїЄєҐґ]+)?$/u.test(w)),'lexical token');
ok(r.sentence===r.spokenWords.join(' ')+'.','written reconstruction');ok(r.unit==='spoken-word'&&!r.playable&&!r.nativeSpeechApproved,'acceptance row');
ok(r.expectedCount>=3&&r.expectedCount<=6,'range');ok(r.difficulty===(r.expectedCount===3?'easy':r.expectedCount===4?'medium':'hard'),'difficulty');counts[r.expectedCount]=(counts[r.expectedCount]||0)+1;}
ok(counts[3]===10&&counts[4]===15&&counts[5]===15&&counts[6]===10,'distribution');return {assertions,counts,uniqueUnion:old.size+seen.size}}
function run(b,p){const r=verify(b,p);let rejected=0;for(const mutate of [x=>x.rows.pop(),x=>x.acceptance.playable=true,x=>x.rows[0].expectedCount++,x=>x.rows[1].sentence=x.rows[0].sentence,x=>x.rows[0].spokenWords[0]='два слова',x=>x.rows[0].nativeSpeechApproved=true,x=>x.rows[1].id=x.rows[0].id]){let c=JSON.parse(JSON.stringify(b));mutate(c);try{verify(c,p)}catch(e){rejected++;continue}throw Error('accepted mutation')}return {...r,rejected}}
if(require.main===module){const b=JSON.parse(fs.readFileSync(path.join(root,file),'utf8'));console.log(JSON.stringify(run(b,b.priorSources.map(d=>JSON.parse(fs.readFileSync(path.join(root,d.path),'utf8'))))))}
module.exports={verify,run};
