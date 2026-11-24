// Source-only audit. Run from repo root: node scripts/qa-en-au-beginner-150-20261124.cjs
'use strict';
const fs=require('node:fs');
const bank=JSON.parse(fs.readFileSync('src/content/soundPlay/en-au-beginner-150-20261124-draft.json','utf8'));
const old=JSON.parse(fs.readFileSync('src/content/beginnerEnglishDraft.ts','utf8').match(/=\s*(\[[\s\S]*\]);/)[1]);
const priorWords=old.map(r=>r.word);
function audit(b,legacy){
 let n=0; const check=(v,m)=>{if(!v)throw Error(m);n++};
 check(b.locale==="en-AU","locale");check(b.mode==="beginner","mode");check(b.activation===false,"inactive");check(b.status==="inactive-source-draft","status");check(Object.values(b.acceptance).every(x=>x===false),"acceptance flags");
 const all=new Set(),ids=new Set();
 for(const level of ["easy","medium","hard"]){
  const a=b.banks[level];check(a.length===50,`${level} count ${a.length}`);
  for(const r of a){
   check(r.level===level,`${r.id} level`);
   check(r.prefilledFirst===(level==="easy"),`${r.id} prefill`);
   check(/^[A-Z]{3}$/.test(r.word)&&new Set(r.word).size===3,`${r.id} answer`);
   check(!all.has(r.word),`repeated target ${r.word}`);all.add(r.word);
   check(!ids.has(r.id),`duplicate id ${r.id}`);ids.add(r.id);
   check(r.incorrectKeys.length===2&&new Set(r.incorrectKeys).size===2&&r.incorrectKeys.every(k=>/^[A-Z]$/.test(k)&&!r.word.includes(k)),`${r.word} wrong keys`);
   check(new Set([...r.word,...r.incorrectKeys]).size===5,`${r.word} five keys`);
   check(r.clue.trim().length>=12&&r.clue.length<=130,`${r.word} clue length`);
   check(!new RegExp("\\b"+r.word+"\\b","i").test(r.clue),`${r.word} clue leak`);
   check((level==="easy")===legacy.includes(r.word),`${r.word} provenance`);
   check(r.source===(level==="easy"?"adapted-existing-English-draft":"new-en-AU-target"),`${r.word} source`);
   if(level==="hard"){
    check(r.plausibleWrongKey===r.incorrectKeys[0],`${r.word} plausible distractor`);
    check(/^[A-Z]$/.test(r.confusableAnswerLetter)&&r.word.includes(r.confusableAnswerLetter),`${r.word} confusable answer letter`);
    check(typeof r.phonologyNote==="string"&&r.phonologyNote.length>=12,`${r.word} missing phonology note`);
   }else check(r.plausibleWrongKey===undefined&&r.phonologyNote===undefined&&r.confusableAnswerLetter===undefined,`${r.word} unexpected hard metadata`);
  }
 }
 check(all.size===150,"global target count");check(legacy.length===50&&new Set(legacy).size===50,"legacy count");check(b.banks.easy.every((r,i)=>r.word===legacy[i]),"legacy order");return n;
}
console.log('Source assertions passed:',audit(bank,priorWords));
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
["bad confusable source",b=>{b.banks.hard[0].confusableAnswerLetter="Q"}]];
let rejected=0;
for(const [label,fn] of mutations){const copy=JSON.parse(JSON.stringify(bank));fn(copy);try{audit(copy,priorWords)}catch(e){rejected++;continue}throw Error('Mutation escaped: '+label)}
console.log('Negative mutations rejected:',rejected);
