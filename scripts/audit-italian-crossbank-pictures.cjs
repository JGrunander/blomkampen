"use strict";
// Italian Bornholmslek source-only picture and oral-family consistency.
// This verifies editorial source structure; never approves sound, rights, native
// pronunciation, actual child picture comprehension, browser or iPad.
const fs=require("node:fs"),path=require("node:path");
const read=(name)=>JSON.parse(fs.readFileSync(path.join(__dirname,"../src/content/soundPlay/it-"+name+"-draft.json"),"utf8"));
const load=()=>[read("onset"),read("odd-onset"),read("rhyme"),read("ending")];
function auditItalianCrossBankPictures(arr) {
  let assertions=0;
  const check=(value,message)=>{assertions++;if(!value)throw Error("It19 cross-bank: "+message);};
  const [onset,odd,rhyme,ending]=arr;
  for(const bank of arr)check(bank.language==="it"&&bank.locale==="it-IT"&&
    bank.status==="source-draft-not-playable"&&bank.activeInGame===false,
    "source must remain unapproved");
  check(onset.tasks.length===20&&odd.tasks.length===20&&rhyme.tasks.length===18&&
    ending.tasks.length===24,"source task counts");

  const pictures=new Map(),imageOwners=new Map();
  const items=[...onset.soundGroups.flatMap(g=>g.words),
    ...rhyme.groups.flatMap(g=>g.items),
    ...ending.finalSoundGroups.flatMap(g=>g.words)];
  for(const item of items) {
    check(typeof item.word==="string"&&typeof item.picture==="string"&&item.picture.length>0,
      "missing editorial picture");
    if(pictures.has(item.word))check(pictures.get(item.word)===item.picture,
      "cross-bank picture drift: "+item.word);
    pictures.set(item.word,item.picture);
    if(imageOwners.has(item.picture))check(imageOwners.get(item.picture)===item.word,
      "different concepts sharing icon: "+item.word);
    imageOwners.set(item.picture,item.word);
  }
  // fiore is the generic flower, not specifically girasole/sunflower.
  check(pictures.get("fiore")==="🌼"&&pictures.get("pollo")==="🐔",
    "known source-only picture semantics");
  const onsetGroup=new Map(onset.soundGroups.flatMap(g=>g.words.map(w=>[w.word,g.initial])));
  for(const task of odd.tasks) {
    check(task.spokenWords.length===3&&task.pictures.length===3,
      "odd-onset requires three images "+task.id);
    check(task.spokenReference===task.spokenWords.join(". ")+". "+task.question,
      "spoken picture order "+task.id);
    check(task.pictures.every((p,i)=>p.word===task.spokenWords[i]&&
      p.picture===pictures.get(p.word)), "odd-onset picture mismatch "+task.id);
    check(task.spokenWords.filter(w=>onsetGroup.get(w)===task.sharedSpokenInitial).length===2&&
      onsetGroup.get(task.answer)===task.oddSpokenInitial,
      "odd-onset source family "+task.id);
    check([task.voiceAccepted,task.pictureAccepted,task.rightsAccepted,
      task.browserAccepted,task.ipadAccepted,task.playable].every(x=>x===false),
      "prematurely accepted odd-onset "+task.id);
  }
  for(const task of onset.tasks) {
    check(task.voiceApproved===false&&task.picturesApproved===false&&task.playable===false,
      "prematurely accepted onset");
    check(onsetGroup.get(task.answer)===onsetGroup.get(task.cue)&&
      onsetGroup.get(task.answer)===task.initial, "onset source family");
  }
  const rhymeGroup=new Map(rhyme.groups.flatMap(g=>g.items.map(w=>[w.word,g.rime])));
  for(const task of rhyme.tasks) {
    check(task.voiceApproved===false&&task.picturesApproved===false&&task.playable===false,
      "prematurely accepted rhyme");
    check(rhymeGroup.get(task.answer)===rhymeGroup.get(task.cue)&&
      rhymeGroup.get(task.answer)===task.rime, "rhyme source family");
  }
  const endingGroup=new Map(ending.finalSoundGroups.flatMap(g=>g.words.map(w=>[w.word,g.finalSound])));
  for(const task of ending.tasks) {
    check(task.voiceApproved===false&&task.picturesApproved===false&&task.playable===false,
      "prematurely accepted ending");
    check(endingGroup.get(task.answer)===endingGroup.get(task.cue)&&
      endingGroup.get(task.answer)===task.finalSound, "ending source family");
  }
  return {assertions,distinctPictureConcepts:pictures.size,
    draftTasksInspected:82,byMoment:{onset:20,oddOnset:20,rhyme:18,ending:24},
    playableBaseTasks:0};
}
module.exports={load,auditItalianCrossBankPictures};
if(require.main===module) {
  try{process.stdout.write(JSON.stringify(auditItalianCrossBankPictures(load()))+"\n");}
  catch(e){process.stderr.write(String(e)+"\n");process.exitCode=1;}
}
