const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {root,loadTS}=require('./content-tools.cjs');
const {exerciseHint}=loadTS('src/content/exercises.ts');
const read=f=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8'));
function audit(){
 const bank=read('src/content/published.json'),sources=[27,46,81].map(n=>({source:`content/source/danish-${n}.json`,data:read(`content/source/danish-${n}.json`)}));
 const review=read('content/source/danish-83.json'),levels=read('src/content/word-levels.json').da;
 const entries=bank.entries.filter(e=>e.language==='da'&&e.exerciseType==='vocabulary'&&e.partOfSpeech==='numeral'),locales=Object.keys(bank.languageVariants),entryRows=[],pairRows=[];
 assert.equal(entries.length,45);
 for(const e of entries){
  let origin,source;
  for(const s of sources){const found=(s.data.entries??s.data.rows.map(r=>({...r.entry,level:r.level,levelReason:r.levelReason}))).find(r=>r.entryId===e.entryId);if(found){assert(!origin);origin=found;source=s.source;}}
  assert(origin,'Missing original evidence '+e.entryId);assert.equal(origin.word??origin.displayWord,e.displayWord);assert.deepEqual(origin.categoryIds,e.categoryIds);
  const patches=review.patches.filter(p=>p.entryId===e.entryId),current=patches.length?patches.at(-1).afterBuildEntry:origin;
  const pairs={...(current.pairs??current.hintTranslations),da:{hint:current.hint,vagueHint:current.vagueHint}};
  const levelReview=review.rows.find(r=>r.entryId===e.entryId),expectedLevel=levelReview?.afterLevel.level??origin.level;
  assert.deepEqual(levels[e.entryId],{word:e.displayWord,level:expectedLevel});
  if(levelReview){const native=patches.length?current:levelReview.reviewedNativePair;assert.equal(e.hint,native.hint);assert.equal(e.vagueHint,native.vagueHint);assert.deepEqual(e.acceptedAnswers,levelReview.acceptedAnswers);}
  entryRows.push({entryId:e.entryId,answer:e.displayWord,acceptedAnswers:e.acceptedAnswers,categoryIds:e.categoryIds,level:expectedLevel,levelSource:levelReview?'content/source/danish-83.json':source,levelReason:levelReview?.decision??origin.levelReason,originalSource:source});
  for(const locale of locales){const actual=exerciseHint(bank,e,locale),expected=pairs[locale];assert(expected);assert.equal(actual.hint,expected.hint);assert.equal(actual.vagueHint,expected.vagueHint);assert(actual.hint.trim()&&actual.vagueHint.trim()&&actual.hint!==actual.vagueHint);pairRows.push({entryId:e.entryId,clueLanguage:locale,source:patches.length?'content/source/danish-83.json':source,originalSource:source,pairSha256:crypto.createHash('sha256').update(JSON.stringify(actual)).digest('hex'),status:'exact-historical-source-match'});}
 }
 assert.equal(pairRows.length,540);const excluded=bank.entries.filter(e=>e.language==='da'&&e.partOfSpeech==='numeral'&&e.exerciseType!=='vocabulary').map(e=>e.entryId);assert.equal(excluded.length,3);
 return{date:new Date().toISOString(),verification:'Historical source and explicit level reconciliation, not new semantic review, native-speaker, pupil, audio or device acceptance.',publishedDanishEntries:bank.entries.filter(e=>e.language==='da').length,scopedEntries:45,cardinals:entries.filter(e=>e.entryId.startsWith('danish.number.')).length,ordinals:entries.filter(e=>e.entryId.startsWith('danish.ordinal.')).length,scopedPairMatches:540,clueLanguages:locales,entryRows,pairRows,excludedSongContextEntryIds:excluded,newEntries:0,newSemanticReviewedPairs:0,wholeCategoryAccepted:false,wholeDanishAccepted:false};
}
module.exports={audit};
if(require.main===module){const r=audit();if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(r,null,2)+'\n');else console.log(JSON.stringify(r));}
