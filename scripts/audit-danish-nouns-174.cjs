const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {root,loadTS}=require('./content-tools.cjs');
const {exerciseHint}=loadTS('src/content/exercises.ts');
const read=f=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8'));
const hash=pair=>crypto.createHash('sha256').update(JSON.stringify({hint:pair.hint,vagueHint:pair.vagueHint})).digest('hex');
function audit(){
 const bank=read('src/content/published.json'),entries=bank.entries.filter(e=>e.language==='da'&&e.exerciseType==='vocabulary'&&['noun','proper-noun'].includes(e.partOfSpeech)),locales=Object.keys(bank.languageVariants),ids=new Set(entries.map(e=>e.entryId)),index=new Map(),nativeState=new Map();
 function add(id,locale,pair,source,location){if(!ids.has(id)||!locales.includes(locale)||typeof pair?.hint!=='string'||typeof pair?.vagueHint!=='string')return;const key=id+'|'+locale+'|'+hash(pair);if(!index.has(key))index.set(key,{source,location});if(locale==='da')nativeState.set(id,{pair,source,location});}
 function walk(o,source,location,inheritedId){
  if(!o||typeof o!=='object')return;
  if(Array.isArray(o)){o.forEach((v,i)=>walk(v,source,location+'['+i+']',inheritedId));return;}
  const id=o.entryId??o.targetEntryId??o.targetId??inheritedId;
  if(ids.has(id)){
   if(o.entryId||o.targetEntryId||o.targetId)add(id,'da',o,source,location);
   for(const [locale,pair] of Object.entries(o.pairs??o.hintTranslations??{}))add(id,locale,pair,source,location);
   if(o.targetHint&&o.targetVagueHint)add(id,'da',{hint:o.targetHint,vagueHint:o.targetVagueHint},source,location);
   if(o.reviewedNativePair)add(id,'da',o.reviewedNativePair,source,location);
   if((o.locale??o.language)&&o.after)add(id,o.locale??o.language,o.after,source,location);
   if((o.locale??o.language)&&o.pair)add(id,o.locale??o.language,o.pair,source,location);
   if(o.nativeOverride){const prior=nativeState.get(id);assert(prior,'Missing native base for override '+id);add(id,'da',{...prior.pair,...o.nativeOverride},source,location+'.nativeOverride; base '+prior.source+':'+prior.location);}
  }
  for(const [key,value] of Object.entries(o))if(!/^(before|sourceBefore|baseline)/i.test(key))walk(value,source,location+'.'+key,id);
 }
 const files=fs.readdirSync(path.join(root,'content/source')).filter(f=>/^danish-\d+\.json$/.test(f)).sort((a,b)=>Number(a.match(/\d+/)[0])-Number(b.match(/\d+/)[0]));
 for(const file of files){const source='content/source/'+file;walk(read(source),source,'$');}
 // A Danish word may use the clue of its own Swedish or English counterpart. When that clue was read again
 // and replaced, the review file with the text before and after is the source.
 const counterpart=new Map();
 for(const name of ['clue-review-words-20261228.json','british-answer-words.json','clue-review-round3-20261229.json']){
  const source='content/source/'+name;if(!fs.existsSync(path.join(root,source)))continue;
  const data=read(source);
  for(const row of data.clues??data){const own=bank.entries.find(e=>e.entryId===row.entryId);if(own)counterpart.set(own.conceptId+'|'+own.language+'|'+hash(own),{source,location:row.entryId});}
 }
 const pairRows=[],entryRows=[];
 for(const e of entries){let matched=0;for(const locale of locales){const actual=exerciseHint(bank,e,locale);assert(actual.hint.trim()&&actual.vagueHint.trim());const signature=hash(actual),evidence=index.get(e.entryId+'|'+locale+'|'+signature)??counterpart.get(e.conceptId+'|'+locale+'|'+signature);if(evidence)matched++;pairRows.push({entryId:e.entryId,clueLanguage:locale,pairSha256:signature,status:evidence?'exact-historical-source-match':'needs-individual-source-resolution',...(evidence??{})});}entryRows.push({entryId:e.entryId,answer:e.displayWord,partOfSpeech:e.partOfSpeech,categoryIds:e.categoryIds,matchedHistoricalPairs:matched,unresolvedPairs:locales.length-matched,wholeEntryAccepted:false});}
 const categories=bank.categories.filter(c=>entries.some(e=>e.categoryIds.includes(c.id))).map(c=>({categoryId:c.id,swedishLabel:c.labels.sv,danishLabel:c.labels.da,scopedEntryIds:entries.filter(e=>e.categoryIds.includes(c.id)).map(e=>e.entryId),wholeCategoryAccepted:false}));
 return{date:new Date().toISOString(),verification:'Exact current runtime text matched to historical Danish source records by entry ID, clue locale and both text fields. This is an evidence inventory, not new semantic, native-speaker, pupil, voice or device acceptance. Unmatched means source resolution is required, not missing playable content.',publishedDanishEntries:bank.entries.filter(e=>e.language==='da').length,scopedEntries:entries.length,byPartOfSpeech:Object.fromEntries(['noun','proper-noun'].map(kind=>[kind,entries.filter(e=>e.partOfSpeech===kind).length])),scopedPairs:pairRows.length,historicalPairMatches:pairRows.filter(r=>r.status==='exact-historical-source-match').length,unresolvedPairs:pairRows.filter(r=>r.status!=='exact-historical-source-match').length,fullySourceMatchedEntries:entryRows.filter(r=>r.unresolvedPairs===0).length,clueLanguages:locales,entryRows,pairRows,categories,categoryMembershipCountsAreNotAdditive:true,newEntries:0,newSemanticReviewedPairs:0,wholeDanishAccepted:false};
}
module.exports={audit};
if(require.main===module){const r=audit();if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(r,null,2)+'\n');else console.log(JSON.stringify({entries:r.scopedEntries,kinds:r.byPartOfSpeech,pairs:r.scopedPairs,matched:r.historicalPairMatches,unresolved:r.unresolvedPairs,fullyMatchedEntries:r.fullySourceMatchedEntries,categories:r.categories.length,newEntries:r.newEntries,newSemanticReviewedPairs:r.newSemanticReviewedPairs,wholeDanishAccepted:r.wholeDanishAccepted}));}
