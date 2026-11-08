const assert=require('node:assert/strict'),s=require('../content/source/danish-05.json'),native=require('../content/source/danish-01.json');
function applyDanishNature(bank){
 const byId=new Map(bank.entries.map(e=>[e.entryId,e])),languages=Object.keys(bank.languageVariants).filter(l=>l!=='da');
 const entries=s.entries.map(r=>{
  const original=native.items.find(n=>n.entryId===r.entryId),n={...original,...r.nativeOverride},source=byId.get(r.sourceEntryId);
  assert.ok(original);assert.equal(n.semanticRelation,'same-selected-meaning');assert.equal(source.language,'en');assert.deepEqual(source.acceptedAnswers,[r.expectedSourceAnswer]);assert.equal(n.conceptId,source.conceptId);assert.deepEqual(n.categoryIds,['nature']);assert.ok(!byId.has(n.entryId));assert.ok(!bank.entries.some(e=>e.language==='da'&&e.acceptedAnswers.includes(n.word)));assert.deepEqual(Object.keys(r.pairs).sort(),[...languages].sort());
  for(const p of Object.values(r.pairs))assert.ok(p.hint&&p.vagueHint&&p.hint!==p.vagueHint);
  return{entryId:n.entryId,conceptId:n.conceptId,language:'da',categoryIds:[...n.categoryIds],displayWord:n.word,acceptedAnswers:[n.word],hint:n.hint,vagueHint:n.vagueHint,hintTranslations:r.pairs,difficulty:n.level==='easy'?'easy':'hard',exerciseType:'vocabulary',reviewStatus:'published',inputAlphabetId:'da',partOfSpeech:'noun',partOfSpeechReviewed:true,grammaticalNumber:n.nounGenderOrNumber==='plural'?'plural':'singular',...(n.nounGenderOrNumber==='en'?{grammaticalGender:'common'}:{}),learningGoals:[],translationEntryIds:{en:n.sourceEntryId},reviewNote:'Danish nature meaning and eleven foreign clue pairs individually reviewed; exact level in word-levels.json. Partial Danish coverage.'};
 });assert.equal(entries.length,37);
 const patched=bank.entries.map(e=>{const p=s.peerClueOverrides.find(p=>p.entryId===e.entryId);if(!p)return e;assert.deepEqual(e.acceptedAnswers,[p.expectedAnswer]);assert.equal(e.hintTranslations?.da,undefined);return{...e,hintTranslations:{...e.hintTranslations,da:p.pair}};});
 return{...bank,categories:bank.categories.map(c=>s.categoryLabels[c.id]?{...c,labels:{...c.labels,da:s.categoryLabels[c.id]}}:c),entries:[...patched,...entries]};
}
module.exports={applyDanishNature};
