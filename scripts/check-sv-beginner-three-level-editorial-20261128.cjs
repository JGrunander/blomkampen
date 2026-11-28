// Pending-only structural check. Fetch the original #64 ref first if objects are absent.
const fs=require('node:fs');const {execFileSync}=require('node:child_process');
const manifest=JSON.parse(fs.readFileSync("docs/content-review/sound-play-pending/sv-beginner-three-level-editorial-20261128.json",'utf8'));
function readPinned(commit,path,blob){const actual=execFileSync('git',['rev-parse',commit+':'+path],{encoding:'utf8'}).trim();if(actual!==blob)throw Error('Source changed: '+path);return execFileSync('git',['show',commit+':'+path],{encoding:'utf8'});}
function check(manifest,source,easyText){
 let assertions=0; const ok=(b,msg)=>{assertions++;if(!b)throw Error(msg)};
 const parse=(s,level)=>JSON.parse(s.match(new RegExp("const "+level+"Source = (\"(?:[^\"\\\\]|\\\\.)*\");"))[1]).split("\n").map(line=>{const [word,clue,keys,near]=line.split("|");return {word,clue,keys:keys.split(","),...(near?{near}:{} )}});
 const easy=JSON.parse(easyText.match(/beginnerSwedishWords[^=]*=\s*(\[[\s\S]*?\]);/)[1]);
 const all=[...easy.map(x=>x.word)], alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ", changes={medium:0,hard:0}, collisions=[];
 ok(easy.length===50,"easy count");ok(!manifest.languageApproved&&!manifest.nativeSpeechApproved&&!manifest.playable&&manifest.scope==="pending-only","manifest must stay pending");
 for(const level of ["medium","hard"]){const rows=parse(source,level);ok(rows.length===50&&manifest[level].length===50,level+" count");
 for(let i=0;i<rows.length;i++){let orig=rows[i], row=manifest[level][i], q=row.proposal;
 ok(JSON.stringify(orig)===JSON.stringify(row.original),"original mismatch "+orig.word);
 ok(row.word===orig.word&&q.word===orig.word&&row.status==="pending","identity/approval "+orig.word);
 ok(typeof row.review==="string"&&row.review.length>10,"missing rationale");
 ok(q.word.length===3&&new Set(q.word).size===3&&[...q.word].every(x=>alphabet.includes(x)),"target");
 ok(q.keys.length===2&&new Set(q.keys).size===2&&q.keys.every(x=>x.length===1&&alphabet.includes(x)&&!q.word.includes(x)),"distractors "+orig.word);
 ok(new Set([...q.word,...q.keys]).size===5,"key count");
 ok(!q.clue.toLocaleUpperCase("sv").split(/[^\p{L}]+/u).includes(q.word),"clue leaks "+orig.word);
 ok(level!=="hard"||q.keys.includes(q.near),"missing near "+orig.word);
 if(JSON.stringify(q)!==JSON.stringify(orig))changes[level]++;
 all.push(q.word);
 }}
 ok(new Set(all).size===150,"unique targets");
 for(const level of ["medium","hard"]) for(const row of manifest[level]) {const q=row.proposal;const keys=new Set([...q.word,...q.keys]);const others=all.filter(w=>w!==q.word&&[...w].every(k=>keys.has(k)));if(others.length)collisions.push({word:q.word,others});}
 return {assertions,counts:{easy:50,medium:50,hard:50,uniqueTargets:150},changes,otherKnownTargetsWithSameAvailableKeys:collisions};
}
const src=readPinned(manifest.sourceCommit,manifest.sourcePath,manifest.sourceBlob),easy=readPinned(manifest.mainCompared,manifest.easyPath,manifest.easyBlob);
const result=check(manifest,src,easy);console.log(JSON.stringify(result,null,2));
