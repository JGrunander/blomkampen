"use strict";
const fs = require("node:fs");
const path = require("node:path");
// Source-only gate. No structural assertion constitutes native/TTS/device acceptance.
const specs = [
  ["it-source-draft.json",{sentences:36,syllables:58}],
  ["it-onset-draft.json",{tasks:20}],
  ["it-rhyme-draft.json",{tasks:18}],
  ["it-ending-draft.json",{tasks:24}],
  ["it-blend-draft.json",{tasks:27}],
  ["it-compounds-draft.json",{tasks:18}],
  ["it-length-contrast-draft.json",{pairs:10}],
  ["it-odd-onset-draft.json",{tasks:20}],
  ["it-remove-part-draft.json",{tasks:14}],
];
function loadItalianDraftBanks(){
  const dir = path.resolve(__dirname,"../src/content/soundPlay");
  return Object.fromEntries(specs.map(([name])=>[name,JSON.parse(fs.readFileSync(path.join(dir,name),"utf8"))]));
}
function auditItalianDraftGates(banks) {
  let assertions=0,baseTasks=0,challengeTasks=0; const ids=new Set();
  const check=(value,message)=>{assertions++;if(!value)throw Error(message);};
  for(const [name,groupCounts] of specs){
    const b=banks[name];check(Boolean(b),"Missing "+name);
    check(b.language==="it" && b.locale==="it-IT","Locale mismatch "+name);
    check(b.status==="source-draft-not-playable" && b.activeInGame===false,"Source accidentally activated "+name);
    if("playableBaseTasks" in b)check(b.playableBaseTasks===0,"Unexpected playable tasks "+name);
    for(const [group,count] of Object.entries(groupCounts)){
      check(Array.isArray(b[group])&&b[group].length===count,"Base-task count changed "+name+"/"+group);
      for(const t of b[group]){
        check(typeof t.id==="string"&&t.id.length>0&&!ids.has(t.id),"Missing/duplicate task ID "+name);
        ids.add(t.id);baseTasks++;
      }
    }
  }
  for(const name of ["it-odd-onset-draft.json","it-remove-part-draft.json"]){
    const b=banks[name];
    check(b.baseTasks===b.tasks.length && b.playableBaseTasks===0,"Challenge count unexpectedly changed "+name);
    check(Object.values(b.qualityGates).every(x=>x===false),"Unauthorized quality acceptance "+name);
    for(const t of b.tasks){
      challengeTasks++;
      for(const field of ["voiceAccepted","pictureAccepted","rightsAccepted","browserAccepted","ipadAccepted","playable"]){
        check(t[field]===false,"Unauthorized "+field+" "+t.id);
      }
      check(t.pictures.length===3,"Not three pictures "+t.id);
      check(new Set(t.pictures.map(p=>p.word)).size===3,"Duplicate choice words "+t.id);
      check(t.pictures.some(p=>p.word===t.answer),"Answer not among pictures "+t.id);
      check(t.answerExplanation.includes(t.answer),"Explanation missing answer "+t.id);
      check(t.spokenReference.length>0,"No spoken source "+t.id);
      if(name.includes("odd-onset")){
        check(t.spokenWords.length===3&&new Set(t.spokenWords).size===3,"Spoken trio missing "+t.id);
        check(t.spokenWords.includes(t.answer),"Odd answer not spoken "+t.id);
        check(t.sharedSpokenInitial!==t.oddSpokenInitial,"Same phoneme in both groups "+t.id);
        check(t.spokenReference===t.spokenWords.join(". ")+". "+t.question,"Spoken order mismatch "+t.id);
        check(t.pictures.every((p,i)=>p.word===t.spokenWords[i]),"Picture order mismatch "+t.id);
        check(new Set(t.pictures.map(p=>p.picture)).size===3,"Duplicate symbols "+t.id);
      }else{
        check(t.answer===t.remainingWord,"Remainder answer mismatch "+t.id);
        check(t.compoundWord.startsWith(t.removedSpokenPart)&&t.compoundWord.slice(t.removedSpokenPart.length)===t.answer,"Incorrect split "+t.id);
        check(new Set(t.pictures.map(p=>p.visualBrief)).size===3,"Ambiguous picture briefs "+t.id);
        check(t.pictures.every(p=>typeof p.visualBrief==="string"&&p.visualBrief.length>8),"No child-picture brief "+t.id);
        check(t.spokenReference.includes(t.compoundWord)&&t.spokenReference.includes(t.removedSpokenPart),"Incomplete spoken prompt "+t.id);
      }
    }
  }
  check(baseTasks===245&&ids.size===245&&challengeTasks===34,"Italian bank total inconsistent");
  return {sourceFiles:9,sourceBaseTasks:baseTasks,challengeBaseTasks:challengeTasks,playableTasks:0,assertions};
}
if(require.main===module)console.log(JSON.stringify(auditItalianDraftGates(loadItalianDraftBanks()),null,2));
module.exports={loadItalianDraftBanks,auditItalianDraftGates};
