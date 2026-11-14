'use strict';
// Italian It05 source-only; no acceptance of speech, child images, rights, browser or iPad.
const fs=require('node:fs'),path=require('node:path');
const read=n=>JSON.parse(fs.readFileSync(path.resolve(__dirname,'../src/content/soundPlay/'+n+'.json'),'utf8'));
const load=()=>({onset:read('it-onset-draft'),compounds:read('it-compounds-draft'),odd:read('it-odd-onset-draft'),rem:read('it-remove-part-draft')});
function auditItalianChallenges(onset,compounds,odd,rem){
let assertions=0;const ok=(v,m)=>{assertions++;if(!v)throw Error("It05: "+m)};
const phoneme=new Map(),pictures=new Map(),source=new Map();
for(const g of onset.soundGroups)for(const x of g.words){ok(!phoneme.has(x.word),"duplicate source");phoneme.set(x.word,g.initial);pictures.set(x.word,x.picture)}
for(const c of compounds.tasks){ok(!source.has(c.answer),"duplicate compound");source.set(c.answer,c)}
for(const s of [odd,rem]){ok(s.status==="source-draft-not-playable"&&s.language==="it"&&s.locale==="it-IT","unapproved language");ok(s.activeInGame===false&&s.playableBaseTasks===0,"active draft");ok(s.baseTasks===s.tasks.length&&Object.values(s.qualityGates).every(x=>x===false),"unapproved gates")}
ok(odd.tasks.length===20&&odd.moment==="oddOnset"&&odd.parentMoment==="firstSound","odd count/moment");
ok(rem.tasks.length===14&&rem.moment==="removePart","remove count/moment");
const seen=new Set(),targets=new Set(),sources=new Set();
for(let i=0;i<odd.tasks.length;i++){const t=odd.tasks[i],id=`it-odd-onset-${String(i+1).padStart(3,"0")}`;
ok(t.id===id&&!seen.has(id),"odd id");seen.add(id);
ok(t.spokenWords.length===3&&new Set(t.spokenWords).size===3&&t.spokenWords.includes(t.answer),"three different words");
ok(!targets.has(t.answer),"repeated target");targets.add(t.answer);
ok(phoneme.get(t.answer)===t.oddSpokenInitial&&t.sharedSpokenInitial!==t.oddSpokenInitial,"incorrect odd phoneme");
const same=t.spokenWords.filter(w=>w!==t.answer);ok(same.length===2&&same.every(w=>phoneme.get(w)===t.sharedSpokenInitial),"incorrect shared phoneme");
ok(t.pictures.length===3&&t.pictures.every((p,j)=>p.word===t.spokenWords[j]&&p.picture===pictures.get(p.word)),"picture word order");
ok(new Set(t.pictures.map(p=>p.picture)).size===3,"duplicate images");
ok(t.spokenReference===t.spokenWords.join(". ")+". "+t.question,"spoken picture order");
ok(t.answerExplanation.includes(t.answer)&&same.every(w=>t.answerExplanation.includes(w)),"answer explanation");
ok([t.voiceAccepted,t.pictureAccepted,t.rightsAccepted,t.browserAccepted,t.ipadAccepted,t.playable].every(v=>v===false),"false accepted odd");
}
for(let i=0;i<rem.tasks.length;i++){const t=rem.tasks[i],id=`it-remove-part-${String(i+1).padStart(3,"0")}`;
ok(t.id===id&&!seen.has(id),"remove id");seen.add(id);
ok(!sources.has(t.compoundWord),"repeated compound");sources.add(t.compoundWord);
const s=source.get(t.compoundWord);
ok(!!s&&s.spokenParts[0]===t.removedSpokenPart&&s.spokenParts[1]===t.remainingWord,"wrong compound source split");
ok(t.compoundWord===t.removedSpokenPart+t.remainingWord&&t.answer===t.remainingWord,"wrong remainder");
ok(t.pictures.length===3&&t.pictures[0].word===t.answer&&new Set(t.pictures.map(p=>p.word)).size===3,"ambiguous choices");
ok(t.pictures.every(p=>p.visualBrief?.length>30)&&new Set(t.pictures.map(p=>p.visualBrief)).size===3,"ambiguous visual briefs");
ok(t.spokenReference.includes(t.compoundWord)&&t.spokenReference.includes(t.removedSpokenPart)&&t.spokenReference.endsWith(t.question),"spoken removal/question");
ok(t.answerExplanation.includes(t.remainingWord)&&t.answerExplanation.includes(t.removedSpokenPart),"missing explanation");
ok([t.voiceAccepted,t.pictureAccepted,t.rightsAccepted,t.browserAccepted,t.ipadAccepted,t.playable].every(v=>v===false),"false accepted removal");
}
ok(seen.size===34&&targets.size===20&&sources.size===14,"not independent tasks");
return {assertions,oddOnset:20,removePart:14,totalNewDrafts:34,playable:0};
}
if(require.main===module){const d=load();process.stdout.write(JSON.stringify(auditItalianChallenges(d.onset,d.compounds,d.odd,d.rem))+'\n')}
module.exports={load,auditItalianChallenges};
