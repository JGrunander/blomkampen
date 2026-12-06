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
