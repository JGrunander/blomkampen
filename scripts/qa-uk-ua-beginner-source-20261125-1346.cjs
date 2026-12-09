const fs=require('node:fs'),path=require('node:path');
const file=path.join(__dirname,'../src/content/soundPlay/uk-UA-beginner-source-20261125-1346.json');
const close=new Set(['бп','пб','дт','тд','зс','сз','жш','шж','гх','хг','кґ','ґк']);
function verify(b){
 let n=0;const ok=(x,m)=>{n++;if(!x)throw Error(m);};
 ok(b.locale==='uk-UA'&&b.mode==='beginner','locale/mode');ok(Object.values(b.acceptance).every(x=>x===false),'inactive');
 ok(b.alphabet.join('')==='абвгґдеєжзиіїйклмнопрстуфхцчшщьюя','alphabet');
 ok(b.words.length===75,'word count');
 const byId=new Map(),all=new Set(),clues=new Set(),ids=new Set(),used=new Set();
 for(const w of b.words){
  const chars=Array.from(w.word);
  ok(chars.length===3&&new Set(chars).size===3,'three distinct letters '+w.word);
  ok(chars.every(c=>b.alphabet.includes(c)),'alphabet word');
  ok(!byId.has(w.id)&&!all.has(w.word),'duplicate word');byId.set(w.id,w);all.add(w.word);
  ok(w.word===w.word.normalize('NFC'),'NFC');
  ok(w.hintUk.endsWith('.')||w.hintUk.endsWith('?'),'punctuation');
  ok(!w.hintUk.toLowerCase().includes(w.word),'answer leak '+w.word+' '+w.hintUk);
  ok(!clues.has(w.hintUk),'duplicate clue');clues.add(w.hintUk);
  ok(Boolean(w.meaningSv),'sense');
  ok(w.obvious.length===2&&new Set(w.obvious).size===2,'distractors');
  ok(w.obvious.every(x=>b.alphabet.includes(x)&&!chars.includes(x)),'obvious letters '+w.word);
  ok(w.near.index>=0&&chars[w.near.index]===w.near.from,'close position');
  ok(b.alphabet.includes(w.near.to)&&!chars.includes(w.near.to)&&!w.obvious.includes(w.near.to),'close false choice '+w.word);
  ok(w.near.nativeAcceptance===false,'native status');
 }
 for(const level of ['easy','medium','hard']){
  const rows=b.levels[level];ok(rows.length===50,'level count');const answers=new Set();
  for(const r of rows){const w=byId.get(r.wordId);
   ok(w&&r.answer===w.word,'word reference');ok(!ids.has(r.id)&&!answers.has(r.answer),'duplicate level item');ids.add(r.id);answers.add(r.answer);used.add(r.answer);
   ok(JSON.stringify(r.preFilled)===JSON.stringify(level==='easy'?[w.word[0],null,null]:[null,null,null]),'prefill');
   ok(r.wrongLetters.length===2&&new Set(r.wrongLetters).size===2,'wrong count');
   ok(r.wrongLetters.every(x=>b.alphabet.includes(x)&&!w.word.includes(x)),'wrong letters');
   ok(r.visibleLetters.length===5&&new Set(r.visibleLetters).size===5,'five buttons');
   ok(r.visibleLetters.join('')===b.alphabet.filter(x=>w.word.includes(x)||r.wrongLetters.includes(x)).join(''),'ABC layout');
   ok(level==='hard'?(close.has(w.near.from+w.near.to)&&r.wrongLetters.includes(w.near.to)&&r.wrongLetters.includes(w.obvious[0])):JSON.stringify(r.wrongLetters)===JSON.stringify(w.obvious),'difficulty contrast');
  }
 }
 ok(ids.size===150,'slot count');ok(used.size===75,'all distinct targets covered');
 return {assertions:n,words:all.size,slots:ids.size,hardPairs:[...new Set(b.levels.hard.map(r=>{const w=byId.get(r.wordId);return w.near.from+w.near.to}))]};
}
function run(b){const q=verify(b);let rejected=0;
 for(const mutate of [x=>x.acceptance.playable=true,x=>x.words[0].word='ккі',x=>x.words[1].word=x.words[0].word,x=>x.words[0].hintUk='кіт.',x=>x.words[0].obvious[0]='к',x=>x.levels.easy[0].preFilled=[null,null,null],x=>x.levels.hard[0].wrongLetters=x.words[0].obvious,x=>x.levels.medium[0].visibleLetters.reverse(),x=>x.levels.medium.pop(),x=>x.levels.easy[1].id=x.levels.easy[0].id]){const c=JSON.parse(JSON.stringify(b));mutate(c);try{verify(c)}catch(e){rejected++;continue}throw Error('mutation accepted')}
 return {...q,rejected};
}

/* Editorial dry-run: validate the later, level-specific review without rewriting
 * the legacy source or treating a provisional assessment as activation approval.
 * This is a source-side projection, not the shared runtime validator. */
function verifyEditorial(b, review, sourceBlob) {
 let assertions=0;
 const ok=(x,m)=>{assertions++;if(!x)throw Error('editorial: '+m);};
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const levels=['easy','medium','hard'];
 const alphabet=b.alphabet;
 const words=new Map(b.words.map(w=>[w.id,w]));
 const byId=new Map(levels.flatMap(level=>b.levels[level].map(row=>[row.id,{level,row}])));
 const counts={easy:0,medium:0,hard:0},changed={easy:0,medium:0,hard:0};
 const seen=new Set(), targets=new Set(), perLevel=new Map(levels.map(l=>[l,new Set()]));
 const staged=[],held=[];
 const nonempty=x=>typeof x==='string'&&x.trim().length>0;
 ok(review.schemaVersion===1&&review.locale===b.locale&&review.mode===b.mode,'review schema/locale/mode');
 ok(review.source?.pr===241&&review.source.path==='src/content/soundPlay/uk-UA-beginner-source-20261125-1346.json'&&review.source.blob===sourceBlob,'source provenance');
 ok(Object.values(b.acceptance).every(v=>v===false),'source must stay inactive');
 ok(Array.isArray(review.rows)&&review.rows.length===150&&byId.size===150,'exact source/sidecar cardinality');
 for(const item of review.rows){
  const found=byId.get(item.id);
  ok(found&&!seen.has(item.id),'unknown/duplicate ID '+item.id);seen.add(item.id);
  const {level,row}=found,w=words.get(row.wordId);
  ok(item.level===level&&item.wordId===row.wordId&&item.answer===row.answer&&w?.word===row.answer,'stable identity '+item.id);
  const units=Array.from(item.answer);
  ok(units.length===3&&new Set(units).size===3&&item.answer===item.answer.normalize('NFC')&&units.every(x=>alphabet.includes(x)),'target units '+item.id);
  ok(!perLevel.get(level).has(item.answer),'duplicate level target '+item.id);perLevel.get(level).add(item.answer);targets.add(item.answer);
  ok(same(item.originalExtras,row.wrongLetters),'original extras drift '+item.id);
  const extras=item.proposedExtras;
  ok(Array.isArray(extras)&&extras.length===2&&new Set(extras).size===2&&extras.every(x=>alphabet.includes(x)&&!units.includes(x)),'invalid proposed extras '+item.id);
  ok(item.activationApproved===false,'source-only review cannot approve activation '+item.id);
  ok(nonempty(item.note)&&Array.isArray(item.sourceCommentIds)&&item.sourceCommentIds.every(Number.isSafeInteger),'missing review evidence '+item.id);
  ok(same(row.preFilled,level==='easy'?[units[0],null,null]:[null,null,null]),'source level support '+item.id);
  counts[level]++;if(!same(extras,row.wrongLetters))changed[level]++;
  if(level==='easy'){
   ok(item.reviewStatus==='preserve-existing'&&same(extras,row.wrongLetters)&&item.near===null,'easy unchanged '+item.id);
  }else if(level==='medium'){
   ok(item.reviewStatus==='editorial-provisional'&&item.near===null&&item.sourceCommentIds.length>0,'medium evidence '+item.id);
  }else{
   const n=item.near;
   ok(n&&Number.isInteger(n.position1Based)&&n.position1Based>=1&&n.position1Based<=3&&units[n.position1Based-1]===n.target,'near position '+item.id);
   ok(extras[0]===n.extra&&n.status===item.reviewStatus&&nonempty(n.pronunciationContext)&&item.sourceCommentIds.length>0,'near evidence/selection '+item.id);
   ok(n.type==='sound'||n.type==='form','near kind '+item.id);
   ok(item.reviewStatus==='editorial-provisional'||item.reviewStatus==='hold-no-approved-close-candidate','hard status '+item.id);
   if(n.type==='form'){
    ok(nonempty(n.soundCandidateSearch)&&nonempty(n.visualReason),'visual reserve needs documented sound search and visual reason '+item.id);
    ok(n.approvedSoundCandidateAvailable===false,'visual reserve cannot replace approved sound '+item.id);
   }
   if(item.reviewStatus==='hold-no-approved-close-candidate'){
    held.push({id:item.id,level,reason:item.note});continue;
   }
  }
  const visibleLetters=alphabet.filter(x=>units.includes(x)||extras.includes(x));
  ok(visibleLetters.length===5&&new Set(visibleLetters).size===5,'projected ABC buttons '+item.id);
  staged.push({id:item.id,wordId:item.wordId,level,answer:item.answer,hintUk:w.hintUk,
   preFilled:[...row.preFilled],wrongLetters:[...extras],visibleLetters,
   near:item.near,reviewStatus:item.reviewStatus,activationApproved:false});
 }
 ok(levels.every(l=>counts[l]===50&&review.counts.levels[l]===counts[l]),'level cardinality');
 ok(targets.size===75&&review.counts.uniqueTargets===targets.size,'unique targets');
 ok(levels.every(l=>review.counts.changedPairs[l]===changed[l]),'changed-pair counts');
 ok(review.counts.held===held.length&&staged.length+held.length===150,'hold count');
 ok(staged.every(x=>!x.activationApproved)&&!staged.some(x=>held.some(h=>h.id===x.id)),'hold/approval isolation');
 return {assertions,counts,changed,held,staged,activationEligible:0};
}
function runEditorial(b,review,sourceBlob){
 const q=verifyEditorial(b,review,sourceBlob);
 const parkForProbe=x=>{let h=x.rows.find(r=>r.reviewStatus.startsWith('hold'));if(!h){h=x.rows.find(r=>r.level==='hard');h.reviewStatus='hold-no-approved-close-candidate';h.near.status=h.reviewStatus;x.counts.held++;}return h;};
 const mutations=[
  x=>x.source.blob='wrong',x=>x.rows.pop(),x=>x.rows[1].id=x.rows[0].id,
  x=>x.rows[0].wordId='unknown',x=>x.rows[0].answer='abc',
  x=>x.rows[0].level='medium',x=>x.rows[0].originalExtras.reverse(),
  x=>x.rows[0].proposedExtras=['a','b'],x=>x.rows[0].proposedExtras=['щ','щ'],
  x=>x.rows[0].proposedExtras=['к','ю'],x=>x.rows[0].proposedExtras.reverse(),
  x=>x.rows[0].activationApproved=true,x=>x.rows[50].near={},
  x=>x.rows[100].near.position1Based=1,x=>x.rows[100].near.extra='щ',
  x=>x.rows[100].near.pronunciationContext='',x=>x.rows[100].near.type='form',
  x=>{const n=x.rows[100].near;n.type='form';n.soundCandidateSearch='reviewed';n.visualReason='shape';n.approvedSoundCandidateAvailable=true;},
  x=>{const h=parkForProbe(x);h.activationApproved=true;},
  x=>x.counts.held+=1,x=>x.counts.changedPairs.medium=0
 ];
 let rejected=0;
 for(const mutate of mutations){const copy=JSON.parse(JSON.stringify(review));mutate(copy);
  try{verifyEditorial(b,copy,sourceBlob);}catch(e){rejected++;continue;}throw Error('editorial mutation accepted '+rejected);}
 const parked=JSON.parse(JSON.stringify(review)),heldRow=parkForProbe(parked);
 const holdProbe=verifyEditorial(b,parked,sourceBlob);
 if(!holdProbe.held.some(r=>r.id===heldRow.id)||holdProbe.staged.some(r=>r.id===heldRow.id)||holdProbe.activationEligible!==0)throw Error('hold isolation probe failed');
 // A synthetic visual-only row exercises the reserve contract, not a real approval.
 const visual=JSON.parse(JSON.stringify(review)),n=visual.rows[100].near;
 n.type='form';n.soundCandidateSearch='synthetic negative-sound search';
 n.visualReason='synthetic form evidence';n.approvedSoundCandidateAvailable=false;
 verifyEditorial(b,visual,sourceBlob);
 return {...q,rejected,syntheticVisualReservePassed:true,syntheticHoldIsolationPassed:true};
}

if(require.main===module){
 const raw=fs.readFileSync(file);
 const b=JSON.parse(raw.toString('utf8'));
 if(process.argv.includes('--editorial')){
  const crypto=require('node:crypto');
  const blob=crypto.createHash('sha1').update('blob '+raw.length+'\0').update(raw).digest('hex');
  const review=JSON.parse(fs.readFileSync(path.join(__dirname,'../docs/content-review/uk-UA-beginner-distractor-review-2026-12-07.json'),'utf8'));
  const {staged,...report}=runEditorial(b,review,blob);
  console.log(JSON.stringify({...report,stagedCount:staged.length,scope:'editorial dry-run, not activation'}));
 }else console.log(JSON.stringify(run(b)));
}
module.exports={verify,run,verifyEditorial,runEditorial};
