const fs=require("node:fs");
const path=require("node:path");
const verify=function(b){let checks=0;function check(ok,m){checks++;if(!ok)throw Error(m)}check(b.locale==="uk-UA"&&b.mode==="onset","mode");check(Object.values(b.acceptance).every(v=>v===false)&&b.acceptance.priorUk01Compared===false,"acceptance");check(b.rows.length===50,"count");const ids=new Set(),pairs=new Set(),answers=new Set(),prompts=new Set(),pos=[0,0,0],groups={};const phones=new Set(["m","b","p","k","d","t","s","ʃ","r","l"]);for(const [w,v] of Object.entries(b.words)){check(/^[а-яіїєґ]+$/u.test(w)&&w===w.normalize("NFC"),"lexicon");check(phones.has(v.phone)&&v.meaningSv.length>0,"annotation");}for(const r of b.rows){check(/^uk-ua-onset-20261125a-\d{3}$/.test(r.id)&&!ids.has(r.id),"id");ids.add(r.id);const pair=[r.prompt,r.answer].sort().join("|");check(r.prompt!==r.answer&&!pairs.has(pair),"pair");pairs.add(pair);check(!answers.has(r.answer)&&!prompts.has(r.prompt),"distinct word targets");answers.add(r.answer);prompts.add(r.prompt);check(r.options.length===3&&new Set(r.options).size===3&&!r.options.includes(r.prompt)&&r.options.includes(r.answer),"choices");check([r.prompt,...r.options].every(w=>b.words[w]),"word metadata");check(b.words[r.prompt].phone===r.initialPhone&&b.words[r.answer].phone===r.initialPhone,"match");check(r.options.filter(w=>b.words[w].phone===r.initialPhone).length===1,"unique correct");check(new Set(r.options.map(w=>b.words[w].phone)).size===3,"contrast");check(r.playable===false&&r.nativeSpeechApproved===false&&r.difficulty==="easy","row gate");groups[r.initialPhone]=(groups[r.initialPhone]||0)+1;pos[r.options.indexOf(r.answer)]++;}check(answers.size===50&&prompts.size===50&&[...answers].every(w=>!prompts.has(w)),"unique lexical pool");check(Object.keys(groups).length===10&&Object.values(groups).every(n=>n===5),"balanced phonemes");check(JSON.stringify(pos)===JSON.stringify([17,17,16]),"positions");return {checks,groups,pos,unique:pairs.size,words:Object.keys(b.words).length}};
const bank=JSON.parse(fs.readFileSync(path.join(__dirname,"../src/content/soundPlay/uk-UA-onset-source-20261125-1146.json"),"utf8"));
const result=verify(bank);
let rejected=0;
for(const mutate of [b=>b.rows[0].answer=b.rows[0].options.find(w=>w!==b.rows[0].answer),
b=>b.rows[0].options[1]=b.rows[0].options[0],
b=>b.rows[0].initialPhone="k",
b=>b.rows[0].playable=true,
b=>b.rows[0].options[1]="мак",
b=>b.acceptance.picturesVerified=true,
b=>b.rows[1].id=b.rows[0].id,
b=>delete b.words[b.rows[0].prompt],
b=>b.rows[0].options.reverse()]){const copy=JSON.parse(JSON.stringify(bank));mutate(copy);try{verify(copy)}catch{rejected++}}
if(rejected!==9)throw Error("Negative mutation accepted");
console.log(JSON.stringify({...result,rejected}));
