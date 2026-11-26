const fs=require("node:fs"), crypto=require("node:crypto"), assert=require("node:assert/strict");
const manifest=JSON.parse(fs.readFileSync("docs/content-review/fi-registry-prep-20261126.json","utf8"));
// Combined #375 re-review: pin the registry-refactored routing file; historical manifest pins remain intact.
const candidatePins={...manifest.sourceBlobs,"src/content/playableSoundRounds.ts":"2048701d3f28926c0870d5ecfae46e7ef8eef18d"};
const p=manifest.sourcePaths; const src=Object.fromEntries(p.map(path=>{const b=fs.readFileSync(path);const sha=crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");assert.equal(sha,candidatePins[path],path+" changed; re-review against fresh base");return [path,b.toString("utf8")]}));
function prepare(p,src){
 let checks=0;const assert=(ok,msg)=>{checks++;if(!ok)throw Error(msg)};
 const norm=s=>s.normalize("NFC").trim().replace(/\s+/gu," ").replace(/[.!?]+$/u,"").toLowerCase();
 const distinct=a=>new Set(a.map(norm)).size===a.length;
 const j=i=>JSON.parse(src[p[i]]);
 const old={sentence:new Set(),syllables:new Set(),oddOnset:new Set(),removePart:new Set()}, oldRows={sentence:0,syllables:0,oddOnset:0,removePart:0};
 const fingerprints=(mode,t)=>mode==="sentence"||mode==="syllables"?norm(t.spokenPrompt):mode==="oddOnset"?t.options.map(norm).sort().join("|"): [t.compoundWord,t.removedPart,t.answer].map(norm).join("|");
 const base=j(1);
 for(const t of base.syllables){old.syllables.add(norm(t.word));oldRows.syllables++}
 for(let i=2;i<=8;i++){
  const matches=[...src[p[i]].matchAll(/export const (\w+):[^=]+=\s*(\[[\s\S]*?\n\]);/g)];
  assert(matches.length===2,p[i]);for(const m of matches){const mode=m[1].endsWith("Sentences")?"sentence":"syllables";for(const [word] of JSON.parse(m[2])){old[mode].add(norm(word));oldRows[mode]++}}
 }
 const arr=name=>JSON.parse(src[p[11]].match(new RegExp("const "+name+"=(\\[.*?\\]) as const"))[1]);
 for(const [a,b,c] of arr("onsetRows")){old.oddOnset.add(fingerprints("oddOnset",{options:[a,b,c]}));oldRows.oddOnset++}
 for(const [compoundWord,removedPart,answer] of arr("removalRows")){old.removePart.add(fingerprints("removePart",{compoundWord,removedPart,answer}));oldRows.removePart++}
 assert(src[p[15]].includes("syllables: finnishTapRounds") && src[p[15]].includes('if (mode === "syllables") return localBank.syllables();'),"Finnish tap path");
 assert(src[p[15]].includes("sentence: finnishSentenceRounds") && src[p[15]].includes('if (mode === "sentence" && localBank.sentence) return localBank.sentence();'),"Finnish sentence path");
 assert(src[p[15]].includes("fi: { oddOnset: finnishOddOnsetRounds") && src[p[15]].includes('if (mode === "oddOnset") return localBank?.oddOnset'),"Finnish odd path");
 assert(src[p[15]].includes("removePart: finnishRemovePartRounds") && src[p[15]].includes('if (mode === "removePart") return localBank?.removePart') && src[p[15]].includes('localRoundBanks[language]'),"Finnish remove path");
 const pictures={...j(14),...base.extraPictures,naula:"/sound-play/nail.svg",matto:"/sound-play/matto.svg",uuni:"/sound-play/uuni.svg"};
 const groups={sentence:[],syllables:[],oddOnset:[],removePart:[]}, skipped=[],ids=new Set();
 const seen=Object.fromEntries(Object.keys(groups).map(mode=>[mode,new Set()]));
 const validCount=(mode,t)=>Number.isInteger(t.answer)&&t.answer>0&&Array.isArray(t.answerUnits)&&t.answerUnits.length===t.answer&&t.answerUnits.every(u=>typeof u==="string"&&u.trim()===u&&u.length>0)&&norm(t.answerUnits.join(mode==="sentence"?" ":""))===norm(t.spokenPrompt);
 const validPictures=t=>t.options.length===3&&distinct(t.options)&&t.options.includes(t.answer)&&t.options.every(w=>!!pictures[w])&&new Set(t.options.map(w=>pictures[w].replace(/\uFE0F/gu,""))).size===3;
 const add=(mode,t,reason)=>{
  assert(typeof t.id==="string"&&!ids.has(t.id),"duplicate ID "+t.id);ids.add(t.id);
  const key=fingerprints(mode,t);
  if(reason||old[mode].has(key)||seen[mode].has(key)){skipped.push({id:t.id,mode,reason:reason||(old[mode].has(key)?"existing game source":"duplicate candidate"),key});return}
  seen[mode].add(key);groups[mode].push(t)
 };
 for(const t of j(9).sentences){const x={id:t.id,spokenPrompt:t.spokenText,answer:t.correctCount,answerUnits:t.spokenUnits};assert(validCount("sentence",x),t.id);add("sentence",x)}
 for(const t of j(10).tasks){const x={id:t.id,spokenPrompt:t.phrase,answer:t.answer,answerUnits:t.words};assert(validCount("sentence",x),t.id);add("sentence",x)}
 for(const t of j(9).syllables){const x={id:t.id,spokenPrompt:t.word,answer:t.correctCount,answerUnits:t.spokenSegments};assert(validCount("syllables",x),t.id);add("syllables",x)}
 for(const t of j(12).tasks){const x={id:t.id,options:t.spokenWords,answer:t.answer,answerExplanation:t.answerExplanation};const same=t.tentativePhoneme.same.replaceAll("/",""),diff=t.tentativePhoneme.different.replaceAll("/","");const soundOK=x.options.filter(w=>w!==x.answer).every(w=>w.startsWith(same))&&x.answer.startsWith(diff)&&same!==diff;add("oddOnset",x,!validPictures(x)?"picture mismatch":!soundOK?"initial sound review":"");}
 for(const t of j(13).tasks){const x={id:t.id,options:t.choices,answer:t.answer,answerExplanation:t.answerExplanation,compoundWord:t.compoundWord,removedPart:t.removedPart};const boundary=x.compoundWord===x.removedPart+x.answer||x.compoundWord===x.answer+x.removedPart;add("removePart",x,!validPictures(x)?"picture mismatch":!boundary?"exact boundary unsupported":["congarumpu","vetoketjusuu"].includes(x.compoundWord)?"lexical spelling or child familiarity review":"");}
 const banks=Object.fromEntries(Object.entries(groups).map(([mode,tasks])=>[mode,{schemaVersion:1,status:"pending-review",id:`fi-${mode}-registry-prep-20261126`,language:"fi",mode,tasks}]));
 for(const [mode,bank] of Object.entries(banks)){assert(bank.status==="pending-review",mode);for(const t of bank.tasks){assert(!old[mode].has(fingerprints(mode,t)),t.id);assert(mode==="sentence"||mode==="syllables"?validCount(mode,t):validPictures(t),t.id);if(mode==="removePart")assert(t.compoundWord===t.removedPart+t.answer||t.compoundWord===t.answer+t.removedPart,t.id);if(mode==="oddOnset")assert(t.answerExplanation.length>0,t.id)}}
 const example=banks.sentence.tasks[0];assert(!validCount("sentence",{...example,answer:example.answer+1}),"negative count");assert(!validCount("sentence",{...example,answerUnits:example.answerUnits.map(()=> "x")}),"negative units");const pic=banks.oddOnset.tasks[0];assert(!validPictures({...pic,options:[pic.answer,pic.answer,pic.answer]}),"negative choices");
 return {banks,skipped,oldRows,oldUnique:Object.fromEntries(Object.entries(old).map(([k,v])=>[k,v.size])),checks,sourceRows:ids.size};
}
const result=prepare(p,src);for(const [mode,path] of Object.entries(manifest.bankPaths))assert.deepEqual(JSON.parse(fs.readFileSync(path,"utf8")),result.banks[mode],path);assert.deepEqual(result.skipped,manifest.skipped);console.log(JSON.stringify({counts:manifest.counts,checks:result.checks,sourceRows:result.sourceRows,existingUnique:result.oldUnique},null,2));
