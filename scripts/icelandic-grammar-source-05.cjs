const assert=require('node:assert/strict');
const {loadTS,validation}=require('./content-tools.cjs');
const {exerciseHint}=loadTS('src/content/exercises.ts');
function compileGrammar(source,vocabulary,bank){
 assert.equal(source.stage,'ordinary-grammar-source-candidate-not-runtime');assert.equal(source.wordLanguage,'is');
 assert.equal(source.publishedEntries,0);assert.equal(source.visibleInLanguageOptions,false);
 assert.deepEqual(source.clueLocales,[...Object.keys(bank.languageVariants),'is']);
 assert.deepEqual(source.clueLocales,vocabulary.clueLocales);
 const ids=new Set(vocabulary.entries.map(e=>e.entryId)),levels={};
 const entries=source.rows.map(row=>{
  assert(!ids.has(row.entryId));ids.add(row.entryId);
  const parent=vocabulary.entries.find(e=>e.entryId===row.baseEntryId);assert(parent,'Missing staged parent');
  assert.equal(parent.displayWord,row.parentLemma);assert.equal(parent.partOfSpeech,row.partOfSpeech);
  assert.equal(row.exerciseType,'grammar-completion');assert.equal(row.context.split('___').length,2,'One blank required');
  assert.equal(row.displayWord,row.displayWord.normalize('NFC').toLocaleUpperCase('is-IS'));
  assert([...row.displayWord].every(ch=>vocabulary.languageDefinition.alphabet.includes(ch)));
  assert.deepEqual(row.acceptedAnswers,[row.displayWord]);assert(['easy','medium','hard'].includes(row.level)&&row.levelReason.trim());
  assert(row.primaryFormEvidence.read&&row.primaryFormEvidence.url&&row.primaryFormEvidence.location);
  if(row.kind==='noun-plural'){assert.equal(row.partOfSpeech,'noun');assert.deepEqual(row.target,{grammaticalCase:'nominative',grammaticalNumber:'plural',definiteness:'indefinite'});}
  else if(row.kind==='verb-past'){assert.equal(row.partOfSpeech,'verb');assert.deepEqual(row.target,{tense:'past',mood:'indicative',person:3,grammaticalNumber:'singular'});}
  else {assert(['adjective-neuter','adjective-feminine'].includes(row.kind));assert.equal(row.partOfSpeech,'adjective');assert.deepEqual(row.target,{adjectiveDegree:'positive',adjectiveInflection:'strong',grammaticalGender:row.kind==='adjective-neuter'?'neuter':'feminine',grammaticalCase:'nominative',grammaticalNumber:'singular'});}
  assert.deepEqual(Object.keys(row.pairs),source.clueLocales);
  const invariantPlural=row.kind==='noun-plural'&&row.parentLemma===row.displayWord;
  for(const pair of Object.values(row.pairs)){
   assert(pair.hint.trim()&&pair.vagueHint.trim()&&pair.hint!==pair.vagueHint);
   if(invariantPlural){
    for(const text of [pair.hint,pair.vagueHint]){
     const words=text.normalize('NFC').toLocaleUpperCase('is-IS').match(/[\p{L}\p{M}]+/gu)??[];
     assert(!words.includes(row.displayWord),'Invariant plural clue reveals the answer');
    }
   }else assert(pair.hint.includes(row.parentLemma));
   assert(pair.hint.includes(row.context)&&pair.vagueHint.includes(row.context));
  }
  assert.deepEqual(Object.keys(row.reusedSemanticFragments),source.clueLocales);
  for(const locale of source.clueLocales){
   const fragment=locale==='is'?parent.vagueHint:parent.hintTranslations[locale].vagueHint;
   assert.equal(row.reusedSemanticFragments[locale],fragment);assert(row.pairs[locale].vagueHint.includes(fragment),'Missing meaning anchor');
  }
  const translations=Object.fromEntries(Object.entries(row.pairs).filter(([locale])=>locale!=='is'));
  const entry={entryId:row.entryId,conceptId:parent.conceptId,language:'is',categoryIds:[...parent.categoryIds],displayWord:row.displayWord,acceptedAnswers:[...row.acceptedAnswers],partOfSpeech:row.partOfSpeech,...row.target,...(row.partOfSpeech==='noun'?{grammaticalGender:parent.grammaticalGender}:{}),exerciseType:'grammar-completion',exerciseKey:row.entryId,exercisePrompt:row.context,hint:row.pairs.is.hint,vagueHint:row.pairs.is.vagueHint,hintTranslations:translations,inputAlphabetId:'is',difficulty:row.level,reviewStatus:'draft',learningGoals:[]};
  // loadTS evaluates the shared resolver in a separate VM realm. Compare its
  // returned text fields,not object prototypes across the two realms.
  for(const locale of source.clueLocales){const actual=exerciseHint(bank,entry,locale);assert(actual);assert.equal(actual.hint,row.pairs[locale].hint);assert.equal(actual.vagueHint,row.pairs[locale].vagueHint);}
  levels[row.entryId]={word:row.displayWord,level:row.level};return entry;
 });
 assert.equal(entries.length,source.stagedEntries);assert.equal(source.newNativePairs,entries.length);assert.equal(source.newSupportPairs,entries.length*(source.clueLocales.length-1));assert.equal(source.sourcePairs,entries.length*source.clueLocales.length);
 return{stage:source.stage,entries,levels:{is:levels},clueLocales:source.clueLocales,languageDefinition:vocabulary.languageDefinition,publishedEntries:0,visibleInLanguageOptions:false};
}
function validateIcelandicNaturePluralDraft(vocabulary,bank){
 const draft=compileGrammar(require('../content/source/icelandic-247.json'),vocabulary,bank);
 const existingIds=new Set(bank.entries.map(entry=>entry.entryId));
 for(const entry of draft.entries)assert(!existingIds.has(entry.entryId),'Icelandic draft ID conflicts with the main catalog');
 const nature=bank.categories.find(category=>category.id==='nature');
 assert(nature,'Missing catalog category nature');
 const result=validation.validatePackage({
  schemaVersion:1,packageId:'icelandic-nature-plural-draft',status:'draft',
  languageVariants:{...bank.languageVariants,is:{...draft.languageDefinition,script:'Latn'}},
  categories:[{...nature,labels:{...nature.labels,is:'Náttúra'}}],
  entries:draft.entries.map(entry=>({...entry,difficulty:entry.difficulty==='easy'?'easy':'hard'})),
 },{allowIcelandicDraft:true});
 assert(result.valid,JSON.stringify(result.issues));
 return draft;
}
module.exports={compileGrammar,validateIcelandicNaturePluralDraft};
