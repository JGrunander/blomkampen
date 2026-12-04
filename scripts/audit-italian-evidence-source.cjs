"use strict";
// It16: source-to-evidence synchronization; only checks text/ledger structure.
// No result authorizes Italian TTS, native pronunciation, images, browser or iPad.
const NAMES=["source","onset","rhyme","ending","blend","compounds","length-contrast","odd-onset","remove-part"];
const EXPECTED={sentence:36,syllables:58,onset:20,rhyme:18,ending:24,blend:27,compounds:18,length:10,oddOnset:20,removePart:14};
const GATES=["nativePronunciation","actualItITTTS","childPictureMeaning","pictureRights","realBrowser","physicalIPad"];
function sourceRows(banks){
  const out=[];
  function add(moment,file,rows,shape){
    for(const t of rows){
      const [referenceCue,sourceAnswer,optionWords]=shape(t);
      out.push({id:t.id,moment,source:"src/content/soundPlay/it-"+file+"-draft.json",
        referenceCue,sourceAnswer,optionWords,original:t});
    }
  }
  const b=banks;
  add("sentence","source",b.source.sentences,x=>[x.text,String(x.count),[]]);
  add("syllables","source",b.source.syllables,x=>[x.word,String(x.count),[]]);
  for(const m of ["onset","rhyme","ending"])
    add(m,m,b[m].tasks,x=>[x.cue,x.answer,[x.answer,...x.distractors]]);
  add("blend","blend",b.blend.tasks,x=>[x.spokenSegments.join(" … "),x.answer,[x.answer,...x.distractors]]);
  add("compounds","compounds",b.compounds.tasks,x=>[x.spokenParts.join(" … "),x.answer,[x.answer,...x.distractors]]);
  add("length","length-contrast",b["length-contrast"].pairs,x=>[x.short+"/"+x.long,
    x.short+" | "+x.long,[x.short,x.long]]);
  add("oddOnset","odd-onset",b["odd-onset"].tasks,x=>[x.spokenReference,
    x.answer,x.pictures.map(p=>p.word)]);
  add("removePart","remove-part",b["remove-part"].tasks,x=>[x.spokenReference,
    x.answer,x.pictures.map(p=>p.word)]);
  return out;
}
function auditItalianEvidenceSource(queue,banks){
  let assertions=0, openEvidence=0, pictureTasks=0;
  const check=(value,why)=>{assertions++;if(!value)throw Error("It16 evidence source: "+why);};
  check(queue.schemaVersion===1&&queue.language==="it"&&queue.locale==="it-IT","queue locale/schema");
  check(queue.complete===false&&queue.playableBaseTasks===0,"queue unexpectedly playable");
  for(const name of NAMES){
    const b=banks[name];check(Boolean(b),"missing source "+name);
    check(b.language==="it"&&b.locale==="it-IT","wrong source locale "+name);
    check(b.status==="source-draft-not-playable"&&b.activeInGame===false,"source activated "+name);
    if("playableBaseTasks" in b)check(b.playableBaseTasks===0,"bank playable "+name);
  }
  // It17: Italian onset/oddOnset source pictures must use one stable
  // semantic key. This is source consistency, NOT native/child picture approval.
  const onsetPictureByWord=new Map(),onsetFamilyByWord=new Map();
  for(const group of banks.onset.soundGroups){
    check(["m","p","f","s","l"].includes(group.initial),"unknown onset family");
    for(const item of group.words){
      check(!onsetPictureByWord.has(item.word),"duplicate onset word "+item.word);
      check(typeof item.picture==="string"&&item.picture.length>0,
        "blank onset picture "+item.word);
      onsetPictureByWord.set(item.word,item.picture);
      onsetFamilyByWord.set(item.word,group.initial);
    }
  }
  check(onsetPictureByWord.size===20,"onset picture inventory");
  // A rooster (gallo) is not the generic Italian pollo/chicken answer.
  check(onsetPictureByWord.get("pollo")==="🐔","pollo shown as rooster");
  for(const task of banks["odd-onset"].tasks){
    check(task.spokenWords.length===3&&task.pictures.length===3,
      "oddOnset picture count "+task.id);
    for(let i=0;i<3;i++){
      const picture=task.pictures[i];
      check(picture.word===task.spokenWords[i],"spoken/picture order "+task.id);
      check(onsetPictureByWord.has(picture.word),
        "unknown oddOnset picture word "+task.id+"/"+picture.word);
      check(picture.picture===onsetPictureByWord.get(picture.word),
        "cross-bank picture drift "+task.id+"/"+picture.word);
    }
    check(task.spokenWords.filter(w=>onsetFamilyByWord.get(w)===task.sharedSpokenInitial).length===2,
      "two shared initial families "+task.id);
    check(task.spokenWords.filter(w=>onsetFamilyByWord.get(w)===task.oddSpokenInitial).length===1,
      "one odd initial family "+task.id);
  }


  // It18: Consistent editorial briefs for repeated remove-part answers.
  // These descriptions are not approved images or native pronunciation QA.
  const removePartBriefs=new Map(), removePartUses=new Map();
  for(const task of banks["remove-part"].tasks){
    check(task.compoundWord===task.removedSpokenPart+task.remainingWord,
      "removePart component decomposition "+task.id);
    check(task.answer===task.remainingWord,"removePart remainder "+task.id);
    check(task.pictures.length===3&&task.pictures.filter(p=>p.word===task.answer).length===1,
      "removePart unique picture answer "+task.id);
    for(const picture of task.pictures){
      check(typeof picture.visualBrief==="string"&&picture.visualBrief.trim().length>=24,
        "removePart missing visual brief "+task.id+"/"+picture.word);
      if(removePartBriefs.has(picture.word))
        check(removePartBriefs.get(picture.word)===picture.visualBrief,
          "removePart visual brief drift "+picture.word);
      else removePartBriefs.set(picture.word,picture.visualBrief);
      removePartUses.set(picture.word,(removePartUses.get(picture.word)||0)+1);
    }
  }
  check(removePartBriefs.size===14,"removePart visual concept inventory");
  check(removePartUses.get("scatole")===2&&removePartUses.get("tappi")===3,
    "removePart tin/cork usage inventory");
  check(removePartBriefs.get("scatole").includes("latta")&&
    !removePartBriefs.get("scatole").includes("cartone"),
    "removePart scatole tin semantics");
  check(removePartBriefs.get("tappi").includes("sughero"),
    "removePart tappi cork semantics");

  const source=sourceRows(banks);
  const ids=new Set(),perMoment={};
  for(const s of source){
    check(typeof s.id==="string"&&!ids.has(s.id),"duplicate source ID "+s.id);
    ids.add(s.id);perMoment[s.moment]=(perMoment[s.moment]||0)+1;
    check(typeof s.referenceCue==="string"&&s.referenceCue.length>0,"blank cue "+s.id);
    check(typeof s.sourceAnswer==="string"&&s.sourceAnswer.length>0,"blank answer "+s.id);
    check(s.original.playable!==true,"source task enabled "+s.id);
    if(s.moment==="sentence"||s.moment==="syllables"){
      check(s.optionWords.length===0,"count task has pictures "+s.id);
    }else{
      const count=s.moment==="length"?2:3;
      check(s.optionWords.length===count&&new Set(s.optionWords).size===count,
        "ambiguous source picture words "+s.id);
      if(s.moment!=="length")check(s.optionWords.includes(s.sourceAnswer),"missing source answer "+s.id);
    }
  }
  for(const [moment,count] of Object.entries(EXPECTED))
    check(perMoment[moment]===count,"moment changed "+moment);
  check(source.length===245&&ids.size===245,"source inventory total");
  check(Array.isArray(queue.candidates)&&queue.candidates.length===source.length,"ledger inventory total");
  const candidates=new Map();
  for(const c of queue.candidates){
    check(typeof c.id==="string"&&!candidates.has(c.id),"duplicate ledger ID "+c.id);
    candidates.set(c.id,c);
  }
  for(const s of source){
    const c=candidates.get(s.id);
    check(Boolean(c),"missing ledger candidate "+s.id);
    for(const field of ["id","moment","source","referenceCue","sourceAnswer"])
      check(c[field]===s[field],"stale "+field+" "+s.id);
    check(Array.isArray(c.optionWords)&&JSON.stringify(c.optionWords)===JSON.stringify(s.optionWords),
      "stale option order/word "+s.id);
    check(c.playable===false,"ledger entry prematurely playable "+s.id);
    check(c.gates&&Object.keys(c.gates).sort().join("|")===GATES.slice().sort().join("|"),
      "missing/extra evidence gate "+s.id);
    const hasImages=s.optionWords.length>0;
    if(hasImages)pictureTasks++;
    for(const gate of GATES){
      const row=c.gates[gate];
      if(!hasImages&&(gate==="childPictureMeaning"||gate==="pictureRights")){
        check(row&&row.applicable===false&&!("accepted" in row)&&!("evidence" in row),
          "count-only picture gate incorrectly active "+s.id);
      }else{
        check(row&&row.accepted===false&&row.evidence===null,
          "unverified evidence acceptance "+s.id+"/"+gate);
        openEvidence++;
      }
    }
  }
  check(candidates.size===245&&pictureTasks===151,"picture/total ledger mismatch");
  check(openEvidence===1282&&queue.openEvidenceChecks===openEvidence,
    "open evidence count mismatch");
  check(queue.sourceTasks===245&&queue.pictureTasks===151&&queue.countOnlyTasks===94,
    "queue count metadata stale");
  check(queue.acceptedEvidenceChecks===0,"unverified accepted evidence count");
  return {sourceBaseTasks:source.length,pictureBaseTasks:pictureTasks,
    countOnlyBaseTasks:source.length-pictureTasks,challengeBaseTasks:34,
    evidenceOpen:openEvidence,evidenceAccepted:0,playable:0,
    byMoment:perMoment,assertions};
}
function loadItalianEvidenceSource(){
  const fs=require("node:fs"),path=require("node:path");
  const root=path.resolve(__dirname,"..");
  const json=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8"));
  return {queue:json("docs/content-review/it-acceptance-queue-2026-11-15.json"),
    banks:Object.fromEntries(NAMES.map(n=>[n,json("src/content/soundPlay/it-"+n+"-draft.json")]))};
}
if(require.main===module){
  const {queue,banks}=loadItalianEvidenceSource();
  process.stdout.write(JSON.stringify(auditItalianEvidenceSource(queue,banks),null,2)+"\n");
}
module.exports={sourceRows,auditItalianEvidenceSource,loadItalianEvidenceSource};
