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
