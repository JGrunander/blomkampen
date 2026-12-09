// Source-only audit; no claim of runtime or phonetic acceptance.
'use strict';
const fs=require('node:fs');
const bank=JSON.parse(fs.readFileSync('src/content/soundPlay/en-au-beginner-150-20261124-draft.json','utf8'));
const legacy=JSON.parse(fs.readFileSync('src/content/beginnerEnglishDraft.ts','utf8').match(/=\s*(\[[\s\S]*\]);/)[1]).map(x=>x.word);
function audit(bank,legacy){
 let n=0;const check=(v,m)=>{if(!v)throw Error(m);n++};
 check(bank.locale==="en-AU","locale");check(bank.mode==="beginner","mode");check(bank.activation===false,"inactive");check(bank.status==="inactive-source-draft","status");check(Object.values(bank.acceptance).every(x=>x===false),"acceptance flags");
 const words=new Set(),ids=new Set(),near=["BP","DT","GK","FV","SZ","CK","CG"];
 for(const level of ["easy","medium","hard"]){
  const a=bank.banks[level];check(a.length===50,`${level} count`);
  for(const x of a){
   check(x.level===level,`${x.id} level`);check(x.prefilledFirst===(level==="easy"),`${x.id} prefill`);
   check(/^[A-Z]{3}$/.test(x.word)&&new Set(x.word).size===3,`${x.id} answer`);
   check(!words.has(x.word),`repeated target ${x.word}`);words.add(x.word);check(!ids.has(x.id),`duplicate id ${x.id}`);ids.add(x.id);
   check(x.incorrectKeys.length===2&&new Set(x.incorrectKeys).size===2&&x.incorrectKeys.every(k=>/^[A-Z]$/.test(k)&&!x.word.includes(k)),`${x.word} wrong keys`);
   check(new Set([...x.word,...x.incorrectKeys]).size===5,`${x.word} five keys`);
   check(x.clue.trim().length>=12&&x.clue.length<=130,`${x.word} clue length`);
   check(!x.clue.toUpperCase().includes(x.word),`${x.word} embedded answer leak`);
   check((level==="easy")===legacy.includes(x.word),`${x.word} provenance`);
   check(x.source===(level==="easy"?"adapted-existing-English-draft":"new-en-AU-target"),`${x.word} source`);
   const clear=level==="hard"?[x.incorrectKeys[1]]:x.incorrectKeys;
   check(clear.every(k=>[...x.word].every(c=>!near.some(p=>p.includes(c)&&p.includes(k)))),`${x.word} clear distractor near pair`);
   if(level==="hard"){
    check(x.plausibleWrongKey===x.incorrectKeys[0],`${x.word} plausible distractor`);
    check(/^[A-Z]$/.test(x.confusableAnswerLetter)&&x.word.includes(x.confusableAnswerLetter),`${x.word} confusable letter`);
    check(typeof x.phonologyNote==="string"&&x.phonologyNote.length>=12,`${x.word} phonology note`);
   }else check(x.plausibleWrongKey===undefined&&x.phonologyNote===undefined&&x.confusableAnswerLetter===undefined,`${x.word} unexpected hard metadata`);
  }
 }
 check(words.size===150,"global word count");check(legacy.length===50&&new Set(legacy).size===50,"legacy count");check(bank.banks.easy.every((x,i)=>x.word===legacy[i]),"legacy order");return n;
}
const mutations=[["duplicate target",b=>{b.banks.medium[0].word=b.banks.easy[0].word}],
["wrong letter in target",b=>{b.banks.easy[0].incorrectKeys[0]="S"}],
["duplicate wrong keys",b=>{b.banks.medium[0].incorrectKeys=["Q","Q"]}],
["wrong prefill",b=>{b.banks.medium[0].prefilledFirst=true}],
["hard no plausible distractor",b=>{delete b.banks.hard[0].plausibleWrongKey}],
["hard no rationale",b=>{delete b.banks.hard[0].phonologyNote}],
["clue leaks target",b=>{b.banks.easy[0].clue="The answer is SUN."}],
["activated",b=>{b.activation=true}],
["wrong provenance",b=>{b.banks.easy[0].source="new-en-AU-target"}],
["incomplete level",b=>{b.banks.hard.pop()}],
["bad confusable source",b=>{b.banks.hard[0].confusableAnswerLetter="Q"}],
["clear near letter",b=>{b.banks.easy[0].incorrectKeys[0]="Z"}],
["embedded answer",b=>{b.banks.easy.find(x=>x.word==="NUT").clue="A walnut or an almond."}],
["hard second near letter",b=>{b.banks.hard[0].incorrectKeys[1]="G"}]];
function reject(bank,legacy){let n=0;for(const [label,fn] of mutations){let copy=JSON.parse(JSON.stringify(bank));fn(copy);try{audit(copy,legacy)}catch(e){n++;continue}throw Error("Mutation escaped: "+label)}return n;}
console.log('Source assertions passed:',audit(bank,legacy));
console.log('Negative mutations rejected:',reject(bank,legacy));

// Verify the existing editorial overlay separately: this is not runtime/phonetic acceptance.
function auditHardOverlay(overlay,bank,allowedUnits,sourceBankBlob){
 let checks=0;
 const check=(v,m)=>{if(!v)throw Error(m);checks++};
 const nonempty=x=>typeof x==="string"&&x.trim().length>0;
 const exactArray=(a,b)=>Array.isArray(a)&&a.length===b.length&&a.every((x,i)=>x===b[i]);
 check(overlay.schemaVersion===1&&overlay.sourcePR===168,"overlay identity");
 check(overlay.sourceBankBlob===sourceBankBlob,"source bank blob provenance");
 check(Array.isArray(overlay.rows)&&overlay.rows.length===50,"overlay count");
 const source=new Map(bank.banks.hard.map(row=>[row.id,row]));
 const seenSource=new Set(),seenRuntime=new Set(),seenWord=new Set();
 const acceptedUnits=new Set(allowedUnits);
 check(acceptedUnits.size===26&&[...acceptedUnits].every(x=>/^[A-Z]$/.test(x)),"English keyboard unit set");
 for(const row of overlay.rows){
  const prefix=row.sourceId+": ";
  const s=source.get(row.sourceId);
  check(Boolean(s)&&s.word===row.word,prefix+"source identity");
  check(!seenSource.has(row.sourceId)&&!seenRuntime.has(row.proposedRuntimeId)&&!seenWord.has(row.word),prefix+"duplicate");
  seenSource.add(row.sourceId);seenRuntime.add(row.proposedRuntimeId);seenWord.add(row.word);
  check(row.proposedRuntimeId==="beginner.en.hard."+row.word.toLowerCase(),prefix+"runtime ID");
  check(row.sourceLocale==="en-AU"&&row.targetLanguage==="en"&&row.level==="hard",prefix+"locale/level");
  check(row.prefilledFirst===false,prefix+"prefill");
  const units=Array.from(row.word.normalize("NFC"));
  check(units.length===3&&new Set(units).size===3&&units.every(k=>acceptedUnits.has(k)),prefix+"target units");
  check(exactArray(row.sourceIncorrectKeys,s.incorrectKeys),prefix+"source key provenance");
  const extra=row.incorrectKeys;
  check(Array.isArray(extra)&&extra.length===2&&new Set(extra).size===2&&extra.every(k=>acceptedUnits.has(k)&&!units.includes(k)),prefix+"extra keys");
  check(new Set([...units,...extra]).size===5,prefix+"five keys");
  const near=row.near;
  check(near&&Number.isInteger(near.targetPosition)&&near.targetPosition>=1&&near.targetPosition<=units.length,prefix+"near position");
  check(units[near.targetPosition-1]===near.targetUnit,prefix+"near target match");
  check(near.candidate===extra[0],prefix+"near candidate binding");
  check(near.type==="sound"||near.type==="form",prefix+"near type");
  if(near.type==="form")check(nonempty(near.noSoundCandidateReason),prefix+"documented visual fallback");
  check(nonempty(near.contextualReason)&&nonempty(near.evidenceKind),prefix+"near justification");
  check(row.clearChoice?.candidate===extra[1]&&nonempty(row.clearChoice.reason),prefix+"clear choice binding");
  check(["en-US","en-GB","en-AU"].every(locale=>nonempty(row.pronunciation?.[locale])),prefix+"regional pronunciations");
  check(nonempty(row.clue)&&nonempty(row.spokenAnswerProposal)&&row.spokenAnswerProposal===row.word.toLowerCase(),prefix+"clue/spoken form");
  if(["BOW","ROW","CAN"].includes(row.word))check(nonempty(row.contextSpeechTestProposal),prefix+"context speech test required");
  check(Array.isArray(row.evidence)&&row.evidence.length>0&&row.evidence.every(nonempty),prefix+"evidence");
  check(row.reviewStatus==="ai-reviewed-proposal-not-activated"&&row.activationApproved===false,prefix+"proposal only");
  check(Array.isArray(row.openChecks)&&row.openChecks.length>0&&row.openChecks.every(nonempty),prefix+"open acceptance");
 }
 check(seenSource.size===source.size,"complete source coverage");
 return checks;
}
function auditHardOverlayMutations(overlay,bank,allowedUnits,sourceBankBlob){
 const cases=[
 ["duplicate source",x=>{x.rows[1].sourceId=x.rows[0].sourceId}],
 ["missing row",x=>x.rows.pop()],
 ["foreign target",x=>{x.rows[0].word="C猫T"}],
 ["foreign key",x=>{x.rows[0].incorrectKeys[0]="Ж"}],
 ["multi-unit key",x=>{x.rows[0].incorrectKeys[0]="KK"}],
 ["target key",x=>{x.rows[0].incorrectKeys[1]="C"}],
 ["duplicate keys",x=>{x.rows[0].incorrectKeys[1]=x.rows[0].incorrectKeys[0]}],
 ["wrong position",x=>{x.rows[0].near.targetPosition=2}],
 ["wrong target unit",x=>{x.rows[0].near.targetUnit="O"}],
 ["wrong near candidate",x=>{x.rows[0].near.candidate="Z"}],
 ["visual fallback without reason",x=>{x.rows[0].near.type="form"}],
 ["unsupported near type",x=>{x.rows[0].near.type="random"}],
 ["empty near rationale",x=>{x.rows[0].near.contextualReason=""}],
 ["missing evidence",x=>{x.rows[0].evidence=[]}],
 ["missing locale pronunciation",x=>{delete x.rows[0].pronunciation["en-AU"]}],
 ["wrong clear binding",x=>{x.rows[0].clearChoice.candidate="K"}],
 ["context missing for BOW",x=>{x.rows.find(r=>r.word==="BOW").contextSpeechTestProposal=null}],
 ["false promotion",x=>{x.rows[0].activationApproved=true}],
 ["wrong prefill",x=>{x.rows[0].prefilledFirst=true}],
 ["wrong source blob",x=>{x.sourceBankBlob="not-source"}],
 ["wrong locale",x=>{x.rows[0].targetLanguage="sv"}],
 ["missing acceptance",x=>{x.rows[0].openChecks=[]}]
 ];
 let rejected=0;
 for(const [label,mutate] of cases){
  const copy=JSON.parse(JSON.stringify(overlay));mutate(copy);
  try{auditHardOverlay(copy,bank,allowedUnits,sourceBankBlob)}catch{rejected++;continue}
  throw Error("Hard overlay mutation escaped: "+label);
 }
 return rejected;
}
const hardOverlay=JSON.parse(fs.readFileSync('docs/content-review/en-beginner-hard-editorial-overlay-2026-12-08.json','utf8'));
const englishInputUnits='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const hardSourceText=fs.readFileSync('src/content/soundPlay/en-au-beginner-150-20261124-draft.json','utf8');
const hardSourceBlob=require('node:crypto').createHash('sha1').update('blob '+Buffer.byteLength(hardSourceText)+'\0').update(hardSourceText).digest('hex');
console.log('Hard editorial overlay assertions passed:',auditHardOverlay(hardOverlay,bank,englishInputUnits,hardSourceBlob));
console.log('Hard editorial overlay negative mutations rejected:',auditHardOverlayMutations(hardOverlay,bank,englishInputUnits,hardSourceBlob));
console.log('Editorial proposals only; rendered glyphs, actual voice, clear-choice semantics and sound-before-form candidate ranking are not established by this structural audit.');


// Non-activating editorial dry-run. Preserve original source and existing audits.
function projectHardEditorial(overlay,bank,allowedUnits,sourceBankBlob){
 auditHardOverlay(overlay,bank,allowedUnits,sourceBankBlob);
 let checks=0;
 const check=(v,m)=>{if(!v)throw Error(m);checks++};
 const nonempty=x=>typeof x==="string"&&x.trim().length>0;
 const alphabet=Array.from(allowedUnits);
 const holdIds=new Set(["en-au-beginner-hard-008","en-au-beginner-hard-046"]);
 const expectedLocales=["en-US","en-GB","en-AU"];
 const projected=overlay.rows.map(row=>{
  const prefix=row.sourceId+": ";
  const regional=row.regionalReview;
  check(regional&&JSON.stringify(regional.locales)===JSON.stringify(["en-CA","en-IN"]),prefix+"regional scope");
  check(["provisional-retain","targeted-condition"].includes(regional.status),prefix+"regional status");
  check(regional.actualVoiceVerified===false&&nonempty(regional.assessment)&&nonempty(regional.source),prefix+"regional evidence is provisional");
  check(row.evidence.includes(regional.source),prefix+"regional source linkage");
  check(row.clearChoice.soundReviewStatus==="ai-reviewed-provisional"&&row.clearChoice.formReviewStatus==="pending-rendered-glyph",prefix+"clear-choice acceptance must remain pending");
  check(row.openChecks.includes("actual rendered font and five-key interaction"),prefix+"rendered glyph gate");
  check(row.openChecks.includes("actual selected locale voice; unreviewed fallback must be checked"),prefix+"voice gate");
  check(row.openChecks.includes("shared metadata/level validator and both game surfaces"),prefix+"runtime gate");
  const holds=row.openChecks.filter(note=>note.startsWith("Editorial hold:"));
  check(holds.length===(holdIds.has(row.sourceId)?1:0),prefix+"preserve explicit editorial hold");
  if(regional.status==="targeted-condition"){
   check(row.openChecks.some(note=>note==="Targeted regional condition: "+regional.assessment),prefix+"targeted condition retained");
  }
  if(row.near.type==="form"){
   const search=row.near.soundSearch;
   check(search?.status==="reviewed-no-suitable-sound"&&Array.isArray(search.eligibleSoundCandidates)&&search.eligibleSoundCandidates.length===0&&nonempty(search.evidence),prefix+"visual fallback needs documented unsuccessful sound search");
  }
  check(row.activationApproved===false,prefix+"not approved for activation");
  const keys=new Set([...row.word,...row.incorrectKeys]);
  const displayKeys=alphabet.filter(key=>keys.has(key));
  check(displayKeys.length===5&&new Set(displayKeys).size===5,prefix+"five ABC-ordered keys");
  check(displayKeys.every(key=>keys.has(key))&&row.incorrectKeys[0]===row.near.candidate&&row.incorrectKeys[1]===row.clearChoice.candidate,prefix+"fixed choices and ABC order independent");
  return {
   sourceId:row.sourceId, proposedRuntimeId:row.proposedRuntimeId,
   level:row.level, language:row.targetLanguage, sourceLocale:row.sourceLocale,
   word:row.word, spokenAnswerProposal:row.spokenAnswerProposal, clue:row.clue,
   prefilledFirst:false, incorrectKeys:[...row.incorrectKeys], displayKeys,
   near:{...row.near}, clearChoice:{...row.clearChoice},
   pronunciation:{...row.pronunciation}, reviewedPronunciationLocales:[...expectedLocales],
   regionalReview:{...regional,locales:[...regional.locales]},
   evidence:[...row.evidence], openChecks:[...row.openChecks],
   contextSpeechTestProposal:row.contextSpeechTestProposal,
   reviewStatus:row.reviewStatus, state:holds.length?"editorial-hold":"pending-review",
   activationApproved:false
  };
 });
 const holds=projected.filter(row=>row.state==="editorial-hold");
 check(holds.length===holdIds.size&&holds.every(row=>holdIds.has(row.sourceId)),"exact held source IDs");
 check(projected.length===50&&new Set(projected.map(row=>row.proposedRuntimeId)).size===50,"exact projection identity");
 check(projected.every(row=>row.activationApproved===false),"no promoted rows");
 const counts={projected:projected.length,pendingReview:projected.length-holds.length,editorialHold:holds.length,activationApproved:0};
 return {scope:"editorial dry-run only; no runtime bank written",sourceBankBlob,counts,rows:projected,checks};
}
function testHardEditorialProjection(overlay,bank,allowedUnits,sourceBankBlob){
 const original=JSON.stringify(overlay);
 const projected=projectHardEditorial(overlay,bank,allowedUnits,sourceBankBlob);
 if(JSON.stringify(projected)!==JSON.stringify(projectHardEditorial(overlay,bank,allowedUnits,sourceBankBlob))||JSON.stringify(overlay)!==original)throw Error("Non-deterministic or mutating projection");
 const cases=[
 ["missing regional metadata",x=>{delete x.rows[0].regionalReview}],
 ["wrong regional locale",x=>{x.rows[0].regionalReview.locales[0]="en-NZ"}],
 ["false regional voice approval",x=>{x.rows[0].regionalReview.actualVoiceVerified=true}],
 ["invalid regional status",x=>{x.rows[0].regionalReview.status="approved"}],
 ["unlinked regional source",x=>{x.rows[0].regionalReview.source="https://example.org"}],
 ["blank regional assessment",x=>{x.rows[0].regionalReview.assessment=""}],
 ["missing targeted condition",x=>{let r=x.rows.find(r=>r.regionalReview.status==="targeted-condition");r.openChecks=r.openChecks.filter(n=>!n.startsWith("Targeted regional condition:"))}],
 ["false clear sound approval",x=>{x.rows[0].clearChoice.soundReviewStatus="approved"}],
 ["false clear form approval",x=>{x.rows[0].clearChoice.formReviewStatus="approved"}],
 ["missing glyph gate",x=>{x.rows[0].openChecks=x.rows[0].openChecks.filter(n=>!n.startsWith("actual rendered"))}],
 ["missing voice gate",x=>{x.rows[0].openChecks=x.rows[0].openChecks.filter(n=>!n.startsWith("actual selected"))}],
 ["missing shared runtime gate",x=>{x.rows[0].openChecks=x.rows[0].openChecks.filter(n=>!n.startsWith("shared metadata"))}],
 ["lost EAR hold",x=>{let r=x.rows.find(r=>r.word==="EAR");r.openChecks=r.openChecks.filter(n=>!n.startsWith("Editorial hold:"))}],
 ["lost AXE hold",x=>{let r=x.rows.find(r=>r.word==="AXE");r.openChecks=r.openChecks.filter(n=>!n.startsWith("Editorial hold:"))}],
 ["unregistered hold",x=>{x.rows[0].openChecks.push("Editorial hold: unexpected")}],
 ["false activation",x=>{x.rows[0].activationApproved=true}],
 ["form without sound search",x=>{x.rows[0].near.type="form";x.rows[0].near.noSoundCandidateReason="test only"}],
 ["form despite eligible sound",x=>{x.rows[0].near.type="form";x.rows[0].near.noSoundCandidateReason="test only";x.rows[0].near.soundSearch={status:"reviewed-no-suitable-sound",eligibleSoundCandidates:["K"],evidence:"synthetic test"}}]
 ];
 let rejected=0;
 for(const [label,mutate] of cases){
  const copy=JSON.parse(JSON.stringify(overlay));mutate(copy);
  try{projectHardEditorial(copy,bank,allowedUnits,sourceBankBlob)}catch{rejected++;continue}
  throw Error("Editorial projection mutation escaped: "+label);
 }
 // Synthetic branch coverage only. No claim this is a genuine visual candidate.
 const synthetic=JSON.parse(JSON.stringify(overlay));
 synthetic.rows[0].near.type="form";
 synthetic.rows[0].near.noSoundCandidateReason="synthetic test only";
 synthetic.rows[0].near.soundSearch={status:"reviewed-no-suitable-sound",eligibleSoundCandidates:[],evidence:"synthetic test only"};
 const form=projectHardEditorial(synthetic,bank,allowedUnits,sourceBankBlob);
 if(form.rows[0].near.type!=="form"||form.counts.activationApproved!==0)throw Error("Visual fallback projection guard failed");
 return {projected,rejected,deterministic:true,syntheticFormPassed:true};
}
const editorialDryRun=testHardEditorialProjection(hardOverlay,bank,englishInputUnits,hardSourceBlob);
console.log("Hard editorial dry-run assertions passed:",editorialDryRun.projected.checks);
console.log("Hard editorial dry-run negative mutations rejected:",editorialDryRun.rejected);
console.log("Hard editorial dry-run counts:",JSON.stringify(editorialDryRun.projected.counts));
if(process.argv.includes("--editorial"))console.log("Editorial dry-run JSON:",JSON.stringify(editorialDryRun.projected));
