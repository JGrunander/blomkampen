'use strict';
// It03: oaktiverade italienska slutvokaler och ljudsynteser.
const fs=require('node:fs'),path=require('node:path');
const read=(name)=>JSON.parse(fs.readFileSync(path.resolve(__dirname,'../src/content/soundPlay/'+name+'.json'),'utf8'));
const load=()=>({base:read('it-source-draft'),onset:read('it-onset-draft'),rhyme:read('it-rhyme-draft'),ending:read('it-ending-draft'),blend:read('it-blend-draft')});
function auditItalianIt03({base,onset,rhyme,ending,blend}){
 let assertions=0;const ok=(v,m)=>{assertions++;if(!v)throw Error("Italian It03 QA: "+m)};
 ok(base.language==="it"&&base.activeInGame===false&&base.playableBaseTasks===0,"base not an inactive draft");
 ok(base.sentences.length===36&&base.syllables.length===58,"It01 baseline counts");
 ok(onset.tasks.length===20&&rhyme.tasks.length===18,"It02 baseline counts");
 const sources=[onset,rhyme,ending,blend];
 for(const s of sources)ok(s.language==="it"&&s.locale==="it-IT"&&s.activeInGame===false&&s.status==="source-draft-not-playable","inactive source scope");
 ok(ending.tasks.length===24&&ending.finalSoundGroups.length===4,"ending task count");
 ok(blend.tasks.length===27&&blend.pictureWords.length===27,"blend task count");
 const iconByWord=new Map(),wordByIcon=new Map();
 function put(word,picture){ok(typeof word==="string"&&word.length>0&&typeof picture==="string"&&picture.length>0,"blank word or picture");const old=iconByWord.get(word);ok(!old||old===picture,"picture mismatch for "+word);const prior=wordByIcon.get(picture);ok(!prior||prior===word,"ambiguous image across distinct lexemes "+word+" / "+prior);iconByWord.set(word,picture);wordByIcon.set(picture,word);}
 for(const group of onset.soundGroups)for(const w of group.words)put(w.word,w.picture);
 for(const group of rhyme.groups)for(const w of group.items)put(w.word,w.picture);
 const endingMap=new Map(),finalSet=new Set();
 for(const group of ending.finalSoundGroups){
  ok(["/a/","/o/","/e/","/i/"].includes(group.finalSound)&&!finalSet.has(group.finalSound),"ending class label");finalSet.add(group.finalSound);
  ok(group.words.length===6,"six unique words per final vowel");
  for(const w of group.words){ok(!endingMap.has(w.word),"ending word duplicated");endingMap.set(w.word,group.finalSound);put(w.word,w.picture);}
 }
 const ids=new Set(),answers=new Set();
 for(let i=0;i<ending.tasks.length;i++){
  const t=ending.tasks[i];ok(t.id==="it-ending-"+String(i+1).padStart(3,"0")&&!ids.has(t.id),"stable unique ending ID");ids.add(t.id);
  ok(!answers.has(t.answer),"repeated ending target");answers.add(t.answer);
  ok(endingMap.get(t.answer)===t.finalSound&&endingMap.get(t.cue)===t.finalSound&&t.cue!==t.answer,"wrong cue/final vowel "+t.answer);
  ok(Array.isArray(t.distractors)&&t.distractors.length===2&&new Set([t.answer,...t.distractors]).size===3,"ending options not three words "+t.answer);
  ok(t.distractors.every(x=>endingMap.has(x)&&endingMap.get(x)!==t.finalSound),"false ending distractor "+t.answer);
  ok(new Set([t.answer,...t.distractors].map(x=>iconByWord.get(x))).size===3,"ending pictures indistinct");
  ok(t.voiceApproved===false&&t.picturesApproved===false&&t.playable===false,"ending unapproved activation");
  ok(typeof t.distractorReason==="string"&&t.distractorReason.length>25,"ending distractor rationale");
 }
 const sourceMap=new Map(base.syllables.map(x=>[x.word,x]));
 const blendMap=new Map();
 for(const w of blend.pictureWords){
  ok(!blendMap.has(w.word),"blend picture word duplicated "+w.word);blendMap.set(w.word,w);
  ok(sourceMap.has(w.word)&&w.sourceSyllableId===sourceMap.get(w.word).id,"missing authored syllable source "+w.word);
  put(w.word,w.picture);
 }
 const blendAnswers=new Set();
 for(let i=0;i<blend.tasks.length;i++){
  const t=blend.tasks[i],src=sourceMap.get(t.answer);
  ok(t.id==="it-blend-"+String(i+1).padStart(3,"0")&&!ids.has(t.id),"blend stable ID");ids.add(t.id);
  ok(!blendAnswers.has(t.answer)&&blendMap.has(t.answer),"duplicate or unknown blend word "+t.answer);blendAnswers.add(t.answer);
  ok(src&&t.sourceSyllableId===src.id,"source syllable ID mismatch");
  ok(Array.isArray(t.spokenSegments)&&JSON.stringify(t.spokenSegments)===JSON.stringify(src.segments)&&t.spokenSegments.join("")===t.answer,"spoken syllable mismatch "+t.answer);
  ok(t.spokenSegments.length>=2&&t.spokenSegments.length<=4,"blend segmentation outside 2-4 syllables");
  ok(Array.isArray(t.distractors)&&t.distractors.length===2&&new Set([t.answer,...t.distractors]).size===3,"indistinct blend word options");
  ok(t.distractors.every(x=>blendMap.has(x)),"blend unknown distractor");
  ok(new Set([t.answer,...t.distractors].map(x=>iconByWord.get(x))).size===3,"blend picture ambiguity");
  ok(t.voiceApproved===false&&t.picturesApproved===false&&t.playable===false,"blend unapproved activation");
  ok(typeof t.distractorReason==="string"&&t.distractorReason.length>25,"blend distractor rationale");
 }
 ok(answers.size===24&&blendAnswers.size===27&&ids.size===51,"individual authored base tasks");
 return {assertions,endingDraftTasks:24,blendDraftTasks:27,newDraftBaseTasks:51,italianDraftBaseTasks:183,playableBaseTasks:0,errors:0,distinctCrossMomentPictureWords:iconByWord.size};
}
module.exports={load,auditItalianIt03};
if(require.main===module){try{process.stdout.write(JSON.stringify(auditItalianIt03(load()))+'\n')}catch(e){process.stderr.write(String(e)+'\n');process.exitCode=1;}}
