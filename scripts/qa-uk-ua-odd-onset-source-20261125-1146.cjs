const fs=require("node:fs");
const path=require("node:path");
const verify=function(b){let checks=0;function check(ok,m){checks++;if(!ok)throw Error(m)}check(b.locale==="uk-UA"&&b.mode==="oddOnset","mode");check(Object.values(b.acceptance).every(v=>v===false)&&b.acceptance.priorUk01Compared===false,"acceptance");check(b.rows.length===50,"count");check(b.excludedOnsetPairs.length===50&&new Set(b.excludedOnsetPairs).size===50,"prior pair manifest");const ids=new Set(),triples=new Set(),shared=new Set(),pos=[0,0,0],groups={};for(const r of b.rows){check(/^uk-ua-odd-onset-20261125a-\d{3}$/.test(r.id)&&!ids.has(r.id),"id");ids.add(r.id);check(r.spokenWords.length===3&&new Set(r.spokenWords).size===3&&r.spokenWords.includes(r.answer),"choices");check(r.spokenWords.every(w=>b.words[w]),"metadata");const tri=r.spokenWords.slice().sort().join("|");check(!triples.has(tri),"triple");triples.add(tri);const pair=r.spokenWords.filter(w=>w!==r.answer);const key=pair.slice().sort().join("|");check(!shared.has(key)&&!b.excludedOnsetPairs.includes(key),"shared pair reused");shared.add(key);check(pair.every(w=>b.words[w].phone===r.sharedInitialPhone),"same initial");check(b.words[r.answer].phone===r.answerInitialPhone&&r.answerInitialPhone!==r.sharedInitialPhone,"odd initial");check(r.explanation.includes(pair[0])&&r.explanation.includes(pair[1])&&r.explanation.includes(r.answer),"explanation");check(r.playable===false&&r.nativeSpeechApproved===false&&r.difficulty==="medium","row gate");groups[r.sharedInitialPhone]=(groups[r.sharedInitialPhone]||0)+1;pos[r.spokenWords.indexOf(r.answer)]++;}check(shared.size===50&&triples.size===50,"distinct sets");check(Object.keys(groups).length===10&&Object.values(groups).every(n=>n===5),"balanced groups");check(JSON.stringify(pos)===JSON.stringify([17,17,16]),"positions");return {checks,groups,pos,unique:triples.size}};
const bank=JSON.parse(fs.readFileSync(path.join(__dirname,"../src/content/soundPlay/uk-UA-odd-onset-source-20261125-1146.json"),"utf8"));
const result=verify(bank);
let rejected=0;
for(const mutate of [b=>b.rows[0].answer=b.rows[0].spokenWords[1],
b=>b.rows[0].spokenWords[1]=b.rows[0].spokenWords[0],
b=>b.rows[0].sharedInitialPhone="d",
b=>b.rows[0].playable=true,
b=>b.rows[0].explanation="",
b=>b.acceptance.picturesVerified=true,
b=>b.rows[1].id=b.rows[0].id,
b=>delete b.words[b.rows[0].answer],
b=>b.rows[0].spokenWords.reverse()]){const copy=JSON.parse(JSON.stringify(bank));mutate(copy);try{verify(copy)}catch{rejected++}}
if(rejected!==9)throw Error("Negative mutation accepted");
console.log(JSON.stringify({...result,rejected}));
