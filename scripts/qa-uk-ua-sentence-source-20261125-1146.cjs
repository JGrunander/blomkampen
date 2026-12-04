const fs=require("node:fs");
const path=require("node:path");
const verify=function(b){let checks=0;function check(ok,m){checks++;if(!ok)throw new Error(m)}check(b.locale==="uk-UA"&&b.mode==="sentence","locale/mode");check(b.acceptance.playable===false&&b.acceptance.prior27Compared===false&&b.acceptance.nativeSpeechApproved===false&&b.acceptance.actualAudioVerified===false&&b.acceptance.physicalIPadVerified===false,"acceptance");check(b.rows.length===50,"row count");const ids=new Set(),phrases=new Set(),counts={};for(const r of b.rows){check(/^uk-ua-sentence-20261125a-\d{3}$/.test(r.id)&&!ids.has(r.id),"id "+r.id);ids.add(r.id);const key=r.sentence.normalize("NFC").toLocaleLowerCase("uk").replace(/[’']/g,"ʼ");check(!phrases.has(key),"duplicate "+r.id);phrases.add(key);check(r.sentence===r.sentence.normalize("NFC"),"NFC "+r.id);check(r.spokenWords.every(w=>/^[А-Яа-яІіЇїЄєҐґ]+(?:’[А-Яа-яІіЇїЄєҐґ]+)?$/u.test(w)),"word shape "+r.id);check(r.spokenWords.join(" ")+ "."===r.sentence,"reconstruction "+r.id);check(r.expectedCount===r.spokenWords.length,"facit "+r.id);check(r.unit==="spoken-word"&&r.playable===false&&r.nativeSpeechApproved===false,"row gate "+r.id);check(r.difficulty===(r.expectedCount===3?"easy":r.expectedCount<=5?"medium":"hard"),"difficulty "+r.id);counts[r.expectedCount]=(counts[r.expectedCount]||0)+1;}check(JSON.stringify(counts)===JSON.stringify({3:10,4:15,5:15,6:10}),"distribution");return {checks,counts,unique:phrases.size}};
const bank=JSON.parse(fs.readFileSync(path.join(__dirname,"../src/content/soundPlay/uk-UA-sentence-source-20261125-1146.json"),"utf8"));
const result=verify(bank);
let rejected=0;
for(const mutate of [b=>b.rows[0].expectedCount++,
b=>b.rows[1].id=b.rows[0].id,
b=>{b.rows[1].sentence=b.rows[0].sentence;b.rows[1].spokenWords=b.rows[0].spokenWords},
b=>b.rows[0].playable=true,
b=>b.rows[0].spokenWords.push("!"),
b=>b.acceptance.prior27Compared=true,
b=>b.rows[0].difficulty="hard"]){const copy=JSON.parse(JSON.stringify(bank));mutate(copy);try{verify(copy)}catch{rejected++}}
if(rejected!==7)throw Error("Negative mutation accepted");
console.log(JSON.stringify({...result,rejected}));
