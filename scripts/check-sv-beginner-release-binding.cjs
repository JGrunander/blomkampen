"use strict";
// Pending preflight only. No activation, no CI authentication, no workflow routing.
function parseCandidates(source) {
  const rows=[];
  for(const [level,name] of [["medium","mediumSource"],["hard","hardSource"]]){
    const matches=[...source.matchAll(new RegExp("^const "+name+" = (\"(?:[^\"\\\\]|\\\\.)*\");$","gm"))];
    if(matches.length!==1) throw Error("Missing or ambiguous source "+name);
    const list=JSON.parse(matches[0][1]).split("\n");
    if(list.length!==50) throw Error("Wrong count "+level);
    for(const line of list){
      const f=line.split("|");
      if(f.length!==(level==="hard"?4:3)) throw Error("Invalid source row");
      const [word,clue,keys,near]=f, incorrectKeys=keys.split(",");
      if(!/^[A-ZÅÄÖ]{3}$/u.test(word)||new Set(word).size!==3||!clue.trim()||
         incorrectKeys.length!==2||new Set(incorrectKeys).size!==2||
         incorrectKeys.some(k=>!(/^[A-ZÅÄÖ]$/u.test(k))||word.includes(k))||
         (level==="hard"&&!incorrectKeys.includes(near))) throw Error("Invalid row "+word);
      rows.push({level,word,clue,incorrectKeys,nearSoundKey:near??null});
    }
  }
  if(new Set(rows.map(r=>r.word)).size!==100) throw Error("Duplicate source word");
  return rows;
}

function verifyBinding(expectedSha, actualSha, actualBlobs, rows, receipt){
  const paths=["src/content/beginnerSwedishThreeLevelDraft.ts","src/content/beginnerWords.ts","src/content/beginnerThreeLevelPolicy.ts","src/content/beginnerSession.ts","src/content/beginnerDraftReleaseGate.ts","src/pages/BeginnerSoundPlay.tsx"];
  const sha=x=>typeof x==="string"&&/^[a-f0-9]{40}$/.test(x);
  const errors=[];
  if(!receipt||typeof receipt!=="object") return ["Missing receipt"];
  if(!sha(expectedSha)||actualSha!==expectedSha||receipt.candidateSha!==expectedSha) errors.push("Candidate SHA mismatch");
  if(receipt.locale!=="sv-SE"||receipt.approvedForActivation!==true||receipt.languageReviewPassed!==true) errors.push("No explicit Swedish activation/language approval");
  for(const path of paths){
    if(!sha(actualBlobs?.[path])||receipt.sourceBlobs?.[path]!==actualBlobs[path]) errors.push("Blob mismatch "+path);
  }
  for(const name of ["actions","workersPreview"]){
    const evidence=receipt[name];
    if(evidence?.sha!==expectedSha||evidence?.conclusion!=="success"||typeof evidence?.runId!=="string"||!(/^[1-9]\d*$/.test(evidence.runId))) errors.push("Missing exact-SHA "+name+" evidence");
  }
  const review=receipt.rows;
  if(!Array.isArray(review)||review.length!==100||rows.length!==100) return [...errors,"Wrong review/source count"];
  const index=new Map();
  for(const r of review){
    if(!r||typeof r!=="object"){errors.push("Invalid review row");continue;}
    const key=r.level+":"+r.word;
    if(index.has(key)) errors.push("Duplicate review "+key);
    index.set(key,r);
  }
  for(const source of rows){
    const key=source.level+":"+source.word, r=index.get(key);
    if(!r||r.clue!==source.clue||JSON.stringify(r.incorrectKeys)!==JSON.stringify(source.incorrectKeys)||r.nearSoundKey!==source.nearSoundKey||
      r.playable!==true||r.nativeSpeechApproved!==true||r.languageApproved!==true) errors.push("Unapproved or changed row "+key);
  }
  return errors;
}

function runTests(parseCandidates,verifyBinding,source,sha,blobs){
  const rows=parseCandidates(source), clone=x=>JSON.parse(JSON.stringify(x));
  const evidence={sha,conclusion:"success",runId:"12345"};
  const fake={candidateSha:sha,locale:"sv-SE",approvedForActivation:true,languageReviewPassed:true,sourceBlobs:blobs,actions:evidence,workersPreview:evidence,rows:rows.map(r=>({...r,playable:true,nativeSpeechApproved:true,languageApproved:true}))};
  let count=0; const assert=(cond,label)=>{if(!cond)throw Error(label);count++;};
  assert(verifyBinding(sha,sha,blobs,rows,fake).length===0,"Synthetic positive");
  assert(verifyBinding(sha,sha,blobs,rows,null).length>0,"No receipt");
  assert(verifyBinding(sha,"f".repeat(40),blobs,rows,fake).length>0,"Wrong actual head");
  for(const mutate of [
    x=>x.candidateSha="e".repeat(40),x=>x.locale="en",x=>x.approvedForActivation=false,x=>x.languageReviewPassed="true",
    x=>x.actions.sha="a".repeat(40),x=>x.actions.conclusion="failure",x=>x.actions.runId="",
    x=>x.workersPreview.sha="b".repeat(40),x=>x.workersPreview.conclusion="pending",
    x=>x.rows.pop(),x=>x.rows.push(x.rows[0]),x=>x.rows[1]=x.rows[0],x=>x.rows[0].level="hard",
    x=>x.rows[0].word="XYZ",x=>x.rows[0].clue+="!",x=>x.rows[0].incorrectKeys.reverse(),
    x=>x.rows[50].nearSoundKey=null,x=>x.rows[0].playable=false,x=>x.rows[0].nativeSpeechApproved=false,x=>x.rows[0].languageApproved=false
  ]){let x=clone(fake);mutate(x);assert(verifyBinding(sha,sha,blobs,rows,x).length>0,"Mutation not rejected");}
  for(const p of Object.keys(blobs)){let x=clone(fake);x.sourceBlobs[p]="a".repeat(40);assert(verifyBinding(sha,sha,blobs,rows,x).length>0,"Wrong blob "+p);}
  for(let i=0;i<rows.length;i++){let x=clone(fake);x.rows[i].nativeSpeechApproved=false;assert(verifyBinding(sha,sha,blobs,rows,x).length>0,"Individual approval "+i);}
  return count;
}

module.exports={parseCandidates,verifyBinding,runTests};
if(require.main===module){
  const fs=require("node:fs"),{execFileSync}=require("node:child_process");
  const git=(...args)=>execFileSync("git",args,{encoding:"utf8",maxBuffer:10*1024*1024}).trim();
  const [mode,expected,receiptPath]=process.argv.slice(2);
  if(!["--self-test","--receipt"].includes(mode)||!/^[a-f0-9]{40}$/.test(expected||"")) throw Error("Usage: node scripts/check-sv-beginner-release-binding.cjs --self-test|--receipt <exact SHA> [external receipt.json]");
  const actual=git("rev-parse","HEAD");
  if(actual!==expected||git("status","--porcelain")) throw Error("Require exact clean candidate checkout");
  const paths=["src/content/beginnerSwedishThreeLevelDraft.ts","src/content/beginnerWords.ts","src/content/beginnerThreeLevelPolicy.ts","src/content/beginnerSession.ts","src/content/beginnerDraftReleaseGate.ts","src/pages/BeginnerSoundPlay.tsx"];
  const blobs=Object.fromEntries(paths.map(p=>[p,git("rev-parse",actual+":"+p)]));
  const source=git("show",actual+":"+paths[0]);
  if(mode==="--self-test"){console.log(runTests(parseCandidates,verifyBinding,source,actual,blobs)+" synthetic binding assertions passed; no release approval");}
  else{if(!receiptPath)throw Error("Missing external receipt");const errors=verifyBinding(expected,actual,blobs,parseCandidates(source),JSON.parse(fs.readFileSync(receiptPath,"utf8")));if(errors.length){console.error(errors.join("\n"));process.exitCode=1;}else{console.log("Receipt structurally binds to exact checkout. Independently authenticate real review and mandatory CI; this is not activation.");}}
}
