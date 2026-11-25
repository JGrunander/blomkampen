const fs=require("node:fs");
const path=require("node:path");
const verify=function(b){let checks=0;function check(ok,m){checks++;if(!ok)throw Error(m)}check(b.locale==="uk-UA"&&b.mode==="syllables","locale/mode");check(Object.values(b.acceptance).every(v=>v===false)&&b.acceptance.priorUk01Compared===false,"acceptance");check(b.rows.length===50,"row count");const ids=new Set(),words=new Set(),counts={};for(const r of b.rows){check(/^uk-ua-clap-20261125a-\d{3}$/.test(r.id)&&!ids.has(r.id),"id "+r.id);ids.add(r.id);check(!words.has(r.word.toLocaleLowerCase("uk")),"duplicate "+r.id);words.add(r.word.toLocaleLowerCase("uk"));check(r.word===r.word.normalize("NFC")&&/^[а-яіїєґ]+$/u.test(r.word),"word "+r.id);check(r.clapParts.join("")===r.word,"reconstruction "+r.id);check(r.expectedCount===r.clapParts.length,"count "+r.id);check(r.clapParts.every(p=>(p.match(/[аеєиіїоуюя]/gu)||[]).length===1),"vowel nuclei sanity "+r.id);check(r.unit==="syllable"&&r.playable===false&&r.nativeSpeechApproved===false,"gate "+r.id);check(r.difficulty===(r.expectedCount<=2?"easy":r.expectedCount===3?"medium":"hard"),"difficulty "+r.id);check(typeof r.meaningSv==="string"&&r.meaningSv.length>0,"meaning "+r.id);counts[r.expectedCount]=(counts[r.expectedCount]||0)+1;}check(JSON.stringify(counts)===JSON.stringify({1:10,2:20,3:15,4:5}),"distribution");return {checks,counts,unique:words.size}};
const bank=JSON.parse(fs.readFileSync(path.join(__dirname,"../src/content/soundPlay/uk-UA-syllable-source-20261125-1146.json"),"utf8"));
const result=verify(bank);
let rejected=0;
for(const mutate of [b=>b.rows[0].expectedCount++,
b=>b.rows[1].id=b.rows[0].id,
b=>{b.rows[1].word=b.rows[0].word;b.rows[1].clapParts=b.rows[0].clapParts},
b=>b.rows[0].playable=true,
b=>b.rows[0].clapParts=["м","ох"],
b=>b.acceptance.priorUk01Compared=true,
b=>b.rows[0].difficulty="hard",
b=>b.rows[0].meaningSv=""]){const copy=JSON.parse(JSON.stringify(bank));mutate(copy);try{verify(copy)}catch{rejected++}}
if(rejected!==8)throw Error("Negative mutation accepted");
console.log(JSON.stringify({...result,rejected}));
