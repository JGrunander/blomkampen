'use strict';
// Source-only Icelandic challenge QA; does NOT approve TTS, meaning, pictures, rights or gameplay.
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8"));
function auditIcelandicChallengeDrafts(onset,odd,rem) {
  let checks=0;
  const verify=(yes,why)=>{checks++;if(!yes)throw new Error("Icelandic challenge audit: "+why)};
  const phonemes=new Map(), pictures=new Map();
  for(const g of onset.soundGroups)for(const w of g.words){phonemes.set(w.word,g.initial);pictures.set(w.word,w.picture)}
  for(const source of [odd,rem]){
    verify(source.status==="source-draft-not-playable"&&!source.activeInGame&&source.playableBaseTasks===0,"not activated");
    verify(source.locale==="is-IS"&&source.language==="is","locale");
    verify(source.baseTasks===source.tasks.length,"draft count");
    verify(Object.values(source.qualityGates).every(v=>v===false),"acceptance incomplete");
  }
  verify(odd.tasks.length===25&&rem.tasks.length===16,"expected source task counts");
  verify(new Set(odd.tasks.map(t=>t.id)).size===25,"unique onset ids");
  verify(new Set(odd.tasks.map(t=>t.answer)).size===25,"unique odd targets");
  verify(new Set(rem.tasks.map(t=>t.id)).size===16,"unique removal ids");
  verify(new Set(rem.tasks.map(t=>t.compoundWord)).size===16,"unique compounds");
  for(const t of odd.tasks){
    const [a,b,c]=t.spokenWords;
    verify(new Set(t.spokenWords).size===3&&c===t.answer,t.id+" spoken triple");
    verify(phonemes.get(a)===phonemes.get(b)&&phonemes.get(c)!==phonemes.get(a),t.id+" authored phonemes");
    verify(t.sharedSpokenInitial===phonemes.get(a)&&t.oddSpokenInitial===phonemes.get(c),t.id+" metadata");
    verify(t.pictures.length===3&&new Set(t.pictures.map(x=>x.picture)).size===3,t.id+" distinct images");
    verify(t.pictures.every(x=>pictures.get(x.word)===x.picture),t.id+" source image semantics");
    verify(t.spokenReference.includes(a)&&t.spokenReference.includes(b)&&t.spokenReference.includes(c),t.id+" audio reference");
    verify(t.answerExplanation.includes(c)&&!t.playable&&!t.voiceAccepted&&!t.rightsAccepted,t.id+" locked");
  }
  for(const t of rem.tasks){
    verify(t.compoundWord===t.removedSpokenPart+t.remainingWord,t.id+" exact composition");
    verify(t.answer===t.remainingWord,t.id+" remainder answer");
    verify(t.pictures.length===3&&t.pictures[0].word===t.answer,t.id+" exact answer picture");
    verify(new Set(t.pictures.map(x=>x.word)).size===3,t.id+" choice words");
    verify(new Set(t.pictures.map(x=>x.picture)).size===3&&t.pictures.every(x=>x.picture),t.id+" disjoint pictures");
    verify(t.spokenReference.includes(t.compoundWord)&&t.spokenReference.includes(t.removedSpokenPart),t.id+" audio reference");
    verify(t.answerExplanation.includes(t.remainingWord)&&!t.playable&&!t.voiceAccepted&&!t.rightsAccepted,t.id+" locked");
  }
  return {checks,oddOnset:odd.tasks.length,removePart:rem.tasks.length,playable:0};
}
if(require.main===module){
  const result=auditIcelandicChallengeDrafts(read("src/content/soundPlay/is-onset-draft.json"),
    read("src/content/soundPlay/is-odd-onset-draft.json"),
    read("src/content/soundPlay/is-remove-part-draft.json"));
  process.stdout.write(JSON.stringify(result)+"\n");
}
module.exports={auditIcelandicChallengeDrafts};
