const fs=require('node:fs');
const path=require('node:path');
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
/** Data-only editorial migration; no changes to game rules or input controls. */
function applyCorrections(bank,corrections){
 const entries=new Map(bank.entries.map(e=>[e.entryId,e]));
 const categories=new Set(bank.categories.map(c=>c.id));
 const seen=new Set();
 // Validate every identity and requested field before changing any entry.
 for(const c of corrections){
  const e=entries.get(c.entryId);
  if(seen.has(c.entryId))throw Error('Duplicate editorial target: '+c.entryId);seen.add(c.entryId);
  if(c.previousDisplayWords!==undefined&&(!c.replacementDisplayWord||!Array.isArray(c.previousDisplayWords)||!c.previousDisplayWords.length||new Set(c.previousDisplayWords).size!==c.previousDisplayWords.length||c.previousDisplayWords.some(w=>typeof w!=='string'||!w.trim()||w!==w.trim())))throw Error('Invalid reviewed replacement history');
  if(!e||e.conceptId!==c.conceptId||![c.displayWord,c.replacementDisplayWord,...(c.previousDisplayWords||[])].includes(e.displayWord))throw Error('Editorial correction no longer matches entry: '+c.entryId);
  if(c.difficulty!==undefined&&!['easy','hard'].includes(c.difficulty))throw Error('Invalid editorial difficulty');
  if(c.grammaticalGender!==undefined&&!['masculine','feminine','common'].includes(c.grammaticalGender))throw Error('Invalid editorial grammatical gender');
  if(c.partOfSpeech!==undefined&&!['noun','proper-noun','adjective','verb','adverb','preposition','interjection','particle','letter','determiner','classifier','suffix','other','tense','compound'].includes(c.partOfSpeech))throw Error('Invalid editorial word class');
  if(c.categoryIds&&(!c.categoryIds.length||new Set(c.categoryIds).size!==c.categoryIds.length||c.categoryIds.some(id=>!categories.has(id))))throw Error('Invalid editorial categories');
  for(const f of ['hint','vagueHint'])if(c[f]!==undefined&&(typeof c[f]!=='string'||!c[f].trim()))throw Error('Empty editorial clue');
  if(c.hintTranslations!==undefined){
   if(!c.hintTranslations||typeof c.hintTranslations!=='object'||Array.isArray(c.hintTranslations))throw Error('Invalid editorial support clues');
   for(const [language,clues] of Object.entries(c.hintTranslations)){
    if(!Object.hasOwn(bank.languageVariants||{},language)||language===e.language||!clues||typeof clues!=='object'||Array.isArray(clues)||Object.keys(clues).length!==2||['hint','vagueHint'].some(f=>typeof clues[f]!=='string'||!clues[f].trim())||clues.hint.trim()===clues.vagueHint.trim())throw Error('Invalid editorial support clues');
   }
  }
  if(c.acceptedAnswers&&(!c.replacementDisplayWord||!c.acceptedAnswers.length||c.acceptedAnswers.some(a=>typeof a!=='string'||!a.trim())))throw Error('Invalid editorial answer');
  const cjkAnswer=c.acceptedAnswers&&['zh-Hans','ja','ko'].includes(e.inputAlphabetId);
  if(cjkAnswer){
   // Korean words explicitly review every syllable. Chinese edits may only
   // remove existing character/reading pairs, never introduce new readings.
   const answer=c.acceptedAnswers[0];
   const aligned=c.replacementDisplayWord===answer&&same(c.answerUnits,Array.from(answer))&&typeof c.inputReviewNote==='string'&&c.inputReviewNote.trim();
   const retainedAlternative=a=>{
    return [...e.acceptedAnswers,...(c.previousDisplayWords||[])].some(previous=>previous.includes(a));
   };
   // Only the primary answer is displayed as tiles. Further accepted whole
   // answers may remove an existing conjunction, never introduce new units.
   const alternativesSafe=c.acceptedAnswers.length===1||(new Set(c.acceptedAnswers).size===c.acceptedAnswers.length&&c.acceptedAnswers.every(retainedAlternative));
   const korean=e.inputAlphabetId==='ko'&&[...c.acceptedAnswers,...(c.previousDisplayWords||[])].every(a=>/^[가-힣]+(?: [가-힣]+)*$/u.test(a))&&c.reading===answer;
   let retainedHanzi=false;
   if(e.inputAlphabetId==='zh-Hans'&&e.inputMode==='hanzi-tiles'&&e.pronunciationSystem==='pinyin'&&/^[\p{Script=Han}]+$/u.test(answer)&&typeof c.reading==='string'){
    const oldUnits=e.answerUnits||[],oldReadings=(e.reading||'').split(' '),newReadings=c.reading.split(' ');
    let cursor=0;
    retainedHanzi=oldUnits.length===oldReadings.length&&newReadings.length===Array.from(answer).length&&Array.from(answer).every((unit,i)=>{
     while(cursor<oldUnits.length&&(oldUnits[cursor]!==unit||oldReadings[cursor]!==newReadings[i]))cursor++;
     return cursor++<oldUnits.length;
    });
   }
   if(!aligned||!alternativesSafe||(!korean&&!retainedHanzi))throw Error('CJK answer changes need a separate reading/unit review');
  }
  if((c.reading!==undefined||c.answerUnits!==undefined)&&!cjkAnswer)throw Error('Reading/unit changes require an explicitly reviewed CJK answer');
 }
 let changes=0;
 const assign=(target,key,value)=>{if(value!==undefined&&!same(target[key],value)){target[key]=structuredClone(value);changes++;}};
 for(const c of corrections){
  const e=entries.get(c.entryId);
  for(const f of ['hint','vagueHint','difficulty','categoryIds','acceptedAnswers','partOfSpeech','grammaticalGender'])assign(e,f,c[f]);
  for(const f of ['reading','answerUnits'])assign(e,f,c[f]);
  if(c.partOfSpeech!==undefined)assign(e,'partOfSpeechReviewed',true);
  assign(e,'displayWord',c.replacementDisplayWord);
  if(c.hintTranslations){
   if(!e.hintTranslations)e.hintTranslations={};
   for(const [language,clues]of Object.entries(c.hintTranslations))assign(e.hintTranslations,language,clues);
  }
  // Only explicit or unambiguous same-concept vocabulary peers can share clues.
  const unique=bank.entries.filter(t=>t.conceptId===e.conceptId&&t.language===e.language&&!t.exerciseKey&&t.reviewStatus==='published').length===1;
  for(const other of bank.entries){
   if(other.reviewStatus!=='published'||other.conceptId!==e.conceptId||other.exerciseKey||e.exerciseKey)continue;
   const linked=other.translationEntryIds?.[e.language];
   if(linked?linked!==e.entryId:!unique)continue;
   const translated=other.hintTranslations?.[e.language];
   if(translated)for(const f of ['hint','vagueHint'])assign(translated,f,c[f]);
  }
 }
 // Reviewed legacy variants explicitly reuse another entry's support clues.
 // Their concept IDs differ, so same-concept propagation alone is insufficient.
 for(const variant of bank.entries){
  if(variant.reviewStatus!=='published'||!variant.supportCluesFromEntryId)continue;
  const source=entries.get(variant.supportCluesFromEntryId);
  if(!source)throw Error('Missing reviewed support source: '+variant.entryId);
  for(const language of Object.keys(bank.languageVariants).filter(l=>l!==variant.language)){
   const peers=bank.entries.filter(e=>e.conceptId===source.conceptId&&e.language===language&&e.reviewStatus==='published');
   if(language==='fi'&&peers.length===0)continue;
   if(peers.length!==1)throw Error('Ambiguous reviewed support peer: '+variant.entryId+' '+language);
   const translated=variant.hintTranslations?.[language];
   if (!translated && language === 'fi') continue;
   if(!translated)throw Error('Missing reviewed support translation: '+variant.entryId+' '+language);
   assign(translated,'hint',peers[0].hint);
   assign(translated,'vagueHint',peers[0].vagueHint);
  }
 }
 return changes;
}
// The editorial review covers Swedish answers with Swedish clues. Preserve
// existing clues and answer-form instructions for rounds in other languages.
function applyPublishedClueRevisions(bank,revisions,equivalentEntry){
 const entries=new Map(bank.entries.map(entry=>[entry.entryId,entry]));
 const approved=new Map();
 const validPair=pair=>pair&&['hint','vagueHint'].every(key=>typeof pair[key]==='string'&&pair[key].trim())&&pair.hint.trim()!==pair.vagueHint.trim();
 for(const {entryId,conceptId,displayWord,previous,reviewed} of revisions){
  const entry=entries.get(entryId);
  if(approved.has(entryId)||entry?.language!=='sv'||entry.reviewStatus!=='published'||entry.exerciseType!=='vocabulary'||
     entry.conceptId!==conceptId||entry.displayWord!==displayWord||!validPair(previous)||!validPair(reviewed)){
   throw Error('Invalid published Swedish clue review: '+entryId);
  }
  const pair={hint:entry.hint,vagueHint:entry.vagueHint};
  if(!same(pair,previous)&&!same(pair,reviewed))throw Error('Published Swedish clue review no longer matches entry: '+entryId);
  approved.set(entryId,{entry,previous,reviewed});
 }
 for(const entry of bank.entries){
  // These entries already have a clue independent of the Swedish word entry.
  if(entry.reviewStatus!=='published'||entry.language==='sv'||entry.supportClueKey||
     entry.hintTranslations?.sv||entry.clueTemplate==='wordclass-context')continue;
  const peer=equivalentEntry(bank,entry,'sv');
  const revision=approved.get(peer?.entryId);
  if(revision){
   // Store the meaning only. The runtime appends the answer-form instruction.
   entry.hintTranslations={...entry.hintTranslations,sv:{...revision.previous}};
  }
 }
 for(const {entry,reviewed} of approved.values()){
  entry.hint=reviewed.hint;
  entry.vagueHint=reviewed.vagueHint;
 }
}

// Each row changes one clue. It stops if the text it was read against has changed since.
function applyReadClues(bank,rows){
 const entries=new Map(bank.entries.map(entry=>[entry.entryId,entry])),seen=new Set();
 for(const {entryId,displayWord,field,previous,reviewed} of rows){
  const entry=entries.get(entryId),key=entryId+':'+field;
  if(seen.has(key)||!['hint','vagueHint'].includes(field)||entry?.displayWord!==displayWord||typeof reviewed!=='string'||!reviewed.trim())throw Error('Invalid read clue: '+key);
  if(entry[field]!==previous&&entry[field]!==reviewed)throw Error('Read clue no longer matches entry: '+key);
  seen.add(key);entry[field]=reviewed;
 }
 // A spelling variant shows the clues of its main word, so its copies follow along.
 const changed=new Set(rows.map(row=>row.entryId));
 const peers=new Map(bank.entries.filter(entry=>changed.has(entry.entryId)).map(entry=>[entry.conceptId+'|'+entry.language,entry]));
 for(const entry of bank.entries.filter(item=>item.supportCluesFromEntryId)){
  const concept=entries.get(entry.supportCluesFromEntryId)?.conceptId;
  for(const language of Object.keys(entry.hintTranslations??{})){
   const peer=peers.get(concept+'|'+language);
   if(peer)entry.hintTranslations[language]={hint:peer.hint,vagueHint:peer.vagueHint};
  }
 }
 // Swedish words keep copies of the English clues and vice versa. A copy of an old text gets the reviewed one.
 const replaced=new Map();
 for(const {entryId,previous,reviewed} of rows){
  const entry=entries.get(entryId),key=entry.language+'|'+previous.trim();
  replaced.set(key,[...(replaced.get(key)??[]),{entry,reviewed}]);
 }
 for(const entry of bank.entries.filter(item=>['sv','en'].includes(item.language)&&!item.supportCluesFromEntryId)){
  for(const language of ['sv','en'].filter(code=>code!==entry.language)){
   const copy=entry.hintTranslations?.[language];
   if(!copy)continue;
   for(const field of ['hint','vagueHint']){
    const matches=replaced.get(language+'|'+copy[field]?.trim())??[];
    const own=matches.find(row=>row.entry.conceptId===entry.conceptId||row.entry.entryId===entry.translationEntryIds?.[language]);
    if(own)copy[field]=own.reviewed;
    else if(new Set(matches.map(row=>row.reviewed)).size===1)copy[field]=matches[0].reviewed;
   }
   if(copy.hint===copy.vagueHint)throw Error('Identical copied clues: '+entry.entryId+':'+language);
  }
 }
}

function readCorrections(root=path.resolve(__dirname,'..')){
 const directory=path.join(root,'content/source');
 const manifest=JSON.parse(fs.readFileSync(path.join(directory,'existing-hint-corrections.json'),'utf8'));
 if(Array.isArray(manifest))return manifest;
 if(manifest.schemaVersion!==2||!Array.isArray(manifest.files))throw Error('Invalid editorial corrections manifest');
 return manifest.files.flatMap(filename=>{
  if(!/^existing-review\/[a-zA-Z-]+\.json$/.test(filename))throw Error('Invalid editorial correction filename');
  const rows=JSON.parse(fs.readFileSync(path.join(directory,filename),'utf8'));
  if(!Array.isArray(rows))throw Error('Invalid editorial correction package');
  return rows;
 });
}
function applyToCatalog(root=path.resolve(__dirname,'..')){
 const shards=require('./catalog-shards.cjs');
 const bank=shards.readBank();
 const corrections=readCorrections(root);
 const changes=applyCorrections(bank,corrections);
 if(changes){bank.revision=(bank.revision??1)+1;shards.writeBank(bank);console.log('Existing-content review: '+changes+' editorial fields corrected.');}
 return changes;
}
// Changes American answer words to British ones. The entry, its picture and its meaning stay the same.
function applyBritishWords(bank,{words,clues}){
 const entries=new Map(bank.entries.map(entry=>[entry.entryId,entry]));
 for(const {entryId,american,british} of words){
  const entry=entries.get(entryId);
  if(entry?.language!=='en'||entry.displayWord!==american||!entry.acceptedAnswers.includes(american)||!/^[A-Z][A-Z -]*$/.test(british))throw Error('Invalid British answer word: '+entryId);
  entry.displayWord=british;
  entry.acceptedAnswers=[...new Set(entry.acceptedAnswers.map(answer=>answer===american?british:answer))];
 }
 const colours=bank.categories.find(category=>category.labels.en==='🎨 Colors');
 if(!colours)throw Error('The English colour category has changed');
 colours.labels.en='🎨 Colours';
 applyReadClues(bank,clues);
}

// Swedish words with English clues, and the other way round: show the clue that was read for the
// word itself instead of an older copy. A copy stays when the two words differ in number, or when
// the clue would give away the answer in the other language.
const KEEP_OWN_COPY=new Set(['MEATBALL','KÖTTBULLAR']);
function shareReadClues(bank,sameExercise){
 const byConcept=new Map();
 for(const entry of bank.entries.filter(item=>item.reviewStatus==='published'&&['sv','en'].includes(item.language))){
  const key=entry.conceptId+'|'+entry.language;byConcept.set(key,[...(byConcept.get(key)??[]),entry]);
 }
 let shared=0;
 for(const entry of [...byConcept.values()].flat()){
  const language=entry.language==='sv'?'en':'sv',copy=entry.hintTranslations?.[language];
  if(!copy||entry.exerciseType!=='vocabulary'||entry.supportCluesFromEntryId||KEEP_OWN_COPY.has(entry.displayWord))continue;
  const peers=(byConcept.get(entry.conceptId+'|'+language)??[]).filter(peer=>sameExercise(entry,peer));
  if(peers.length!==1)continue;
  const words=(peers[0].hint+' '+peers[0].vagueHint).toLocaleUpperCase('sv').split(/[^\p{L}\p{N}]+/u).join(' ');
  if(entry.acceptedAnswers.some(answer=>(' '+words+' ').includes(' '+answer+' ')))continue;
  if(copy.hint===peers[0].hint&&copy.vagueHint===peers[0].vagueHint)continue;
  entry.hintTranslations[language]={hint:peers[0].hint,vagueHint:peers[0].vagueHint};shared++;
 }
 return shared;
}

module.exports={shareReadClues,applyBritishWords,applyReadClues,applyCorrections,applyPublishedClueRevisions,applyToCatalog,readCorrections};
if(require.main===module)applyToCatalog();

