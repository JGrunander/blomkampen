'use strict';
// Icelandic sound-play QA ledger – source only, cannot activate unverified exercises.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const files=['is-source','is-onset-draft','is-blend-draft','is-rhyme-draft','is-ending-draft','is-odd-onset-draft','is-remove-part-draft'];
const load=()=>files.map(n=>JSON.parse(fs.readFileSync(path.join(root,'src/content/soundPlay/'+n+'.json'),'utf8')));
const required={
 sentence:['nativeOralCount','isISAudioListening','browserRound','ipadPortrait','ipadLandscape'],
 syllables:['nativeOralCount','isISAudioListening','browserRound','ipadPortrait','ipadLandscape'],
 onset:['nativeSoundContrast','isISAudioListening','childPictureReview','pictureRights','browserRound','ipadPortrait','ipadLandscape'],
 blend:['nativeSyllableSegmentation','segmentedAudioListening','childPictureReview','pictureRights','browserRound','ipadPortrait','ipadLandscape'],
 rhyme:['nativeSoundContrast','isISAudioListening','childPictureReview','pictureRights','browserRound','ipadPortrait','ipadLandscape'],
 ending:['nativeSoundContrast','isISAudioListening','childPictureReview','pictureRights','browserRound','ipadPortrait','ipadLandscape'],
 'odd-onset':['nativeSoundContrast','isISAudioListening','childPictureReview','pictureRights','browserRound','ipadPortrait','ipadLandscape'],
 'remove-part':['nativeCompoundMeaning','isISAudioListening','childPictureReview','pictureRights','browserRound','ipadPortrait','ipadLandscape']
};
function expected(bank){
 const [o,n,b,r,e,odd,rem]=bank;
 for(const src of bank)if(src.language!=='is'||src.status!=='source-draft-not-playable')throw Error('Icelandic source unexpectedly enabled');
 const groups=[
 ['sentence',o.sentences.map(x=>({cue:x.text,answer:String(x.count),units:x.tokens,pictures:[]}))],
 ['syllables',o.syllables.map(x=>({cue:x.word,answer:String(x.count),units:x.segments,pictures:[]}))],
 ['onset',n.tasks.map(x=>({cue:x.cue,answer:x.answer,units:[],pictures:[x.answer,...x.distractors]}))],
 ['blend',b.tasks.map(x=>({cue:x.parts.join(' … '),answer:x.answer,units:x.parts,pictures:[x.answer,...x.distractors]}))],
 ['rhyme',r.tasks.map(x=>({cue:x.cue,answer:x.answer,units:[],pictures:[x.answer,...x.distractors]}))],
 ['ending',e.tasks.map(x=>({cue:x.cue,answer:x.answer,units:[],pictures:[x.answer,...x.distractors]}))],
 ['odd-onset',odd.tasks.map(x=>({cue:x.spokenReference,answer:x.answer,units:[...x.spokenWords],pictures:x.pictures.map(p=>p.word)}))],
 ['remove-part',rem.tasks.map(x=>({cue:x.spokenReference,answer:x.answer,units:[x.compoundWord,x.removedSpokenPart],pictures:x.pictures.map(p=>p.word)}))]
 ];
 return groups.flatMap(([moment,rows])=>rows.map((source,i)=>({id:'is-'+moment+'-'+String(i+1).padStart(3,'0'),moment,source})));
}
function auditLedger(bank,ledger){
 const want=expected(bank);let assertions=0,openChecks=0,passedChecks=0,pictureTasks=0;
 const check=(condition,message)=>{assertions++;if(!condition)throw Error(message);};
 check(ledger.language==='is'&&ledger.locale==='is-IS'&&ledger.activeInGame===false&&ledger.playableBaseTasks===0&&ledger.status==='source-only-not-playable','Icelandic review cannot activate gameplay');
 check(want.length===204&&ledger.tasks.length===204&&ledger.sourceTaskCount===204,'task count mismatch');
 const ids=new Set();
 for(let i=0;i<want.length;i++){
  const source=want[i],row=ledger.tasks[i];
  check(row.id===source.id&&row.moment===source.moment&&!ids.has(row.id),'task ID/duplicate '+source.id);ids.add(row.id);
  check(JSON.stringify(row.source)===JSON.stringify(source.source),'stale answer or source '+source.id);
  const hasPics=source.source.pictures.length>0;
  check(hasPics===!['sentence','syllables'].includes(source.moment),'moment picture mismatch '+source.id);
  if(hasPics){pictureTasks++;check(new Set(source.source.pictures).size===3,'ambiguous choice '+source.id);}
  else check(source.source.units.length>0,'missing spoken units '+source.id);
  const gates=required[row.moment];
  check(Object.keys(row.checks).length===gates.length&&Object.keys(row.checks).every(k=>gates.includes(k)),'missing review gate '+source.id);
  for(const key of gates){
   const state=row.checks[key];check(state&&typeof state.passed==='boolean','missing state '+source.id+'/'+key);
   if(state.passed){
    const evidence=state.evidence;
    check(evidence&&typeof evidence.reviewer==='string'&&evidence.reviewer.trim()&&typeof evidence.method==='string'&&evidence.method.trim()&&typeof evidence.observedAt==='string'&&!Number.isNaN(Date.parse(evidence.observedAt)),'acceptance without real attributed observation '+source.id+'/'+key);
    passedChecks++;
   }else{check(state.evidence===null,'false state must not claim evidence '+source.id+'/'+key);openChecks++;}
  }
 }
 check(pictureTasks===121&&openChecks+passedChecks===1262,'picture/gate totals');
 return {sourceTasks:want.length,picturedTasks:pictureTasks,openChecks,passedChecks,playableBaseTasks:0,assertions};
}
module.exports={load,expected,auditLedger};
if(require.main===module){try{
const ledger=JSON.parse(fs.readFileSync(path.join(root,'docs/content-review/is-acceptance-queue-2026-11-14.json'),'utf8'));
process.stdout.write(JSON.stringify(auditLedger(load(),ledger))+'\n');
}catch(e){process.stderr.write(String(e)+'\n');process.exitCode=1;}}
