const assert=require('node:assert/strict');
const {loadTS}=require('./content-tools.cjs');
const {definiteNounMeaningAnchor}=require('./icelandic-ordinary-source-adapter.cjs');
const {wasReplaced}=require('./icelandic-source-01.cjs');
const {exerciseHint}=loadTS('src/content/exercises.ts');
const definiteNounNumbers = new Map([['noun-definite-singular', 'singular'], ['noun-definite-plural', 'plural']]);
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
  const definiteNounNumber = definiteNounNumbers.get(row.kind);
  if(row.kind==='noun-plural'){assert.equal(row.partOfSpeech,'noun');assert.deepEqual(row.target,{grammaticalCase:'nominative',grammaticalNumber:'plural',definiteness:'indefinite'});}
  else if(definiteNounNumber){
   assert.equal(row.partOfSpeech,'noun');
   assert.deepEqual(row.target,{grammaticalCase:'nominative',grammaticalNumber:definiteNounNumber,definiteness:'definite'});
  }
  else if(row.kind==='verb-past'){assert.equal(row.partOfSpeech,'verb');assert.deepEqual(row.target,{tense:'past',mood:'indicative',person:3,grammaticalNumber:'singular'});}
  else {assert(['adjective-neuter','adjective-feminine'].includes(row.kind));assert.equal(row.partOfSpeech,'adjective');assert.deepEqual(row.target,{adjectiveDegree:'positive',adjectiveInflection:'strong',grammaticalGender:row.kind==='adjective-neuter'?'neuter':'feminine',grammaticalCase:'nominative',grammaticalNumber:'singular'});}
  assert.deepEqual(Object.keys(row.pairs),source.clueLocales);
  const invariantForm=row.parentLemma===row.displayWord;
  for(const pair of Object.values(row.pairs)){
   assert(pair.hint.trim()&&pair.vagueHint.trim()&&pair.hint!==pair.vagueHint);
   if(invariantForm || definiteNounNumber){
    for(const text of [pair.hint,pair.vagueHint]){
     const words=text.normalize('NFC').toLocaleUpperCase('is-IS').match(/[\p{L}\p{M}]+/gu)??[];
     assert(!words.includes(row.displayWord),'Clue reveals the answer');
    }
   }
   if(!invariantForm) assert(pair.hint.includes(row.parentLemma));
   assert(pair.hint.includes(row.context)&&pair.vagueHint.includes(row.context));
  }
  assert.deepEqual(Object.keys(row.reusedSemanticFragments),source.clueLocales);
  for(const locale of source.clueLocales){
   const fragment=locale==='is'?parent.vagueHint:parent.hintTranslations[locale].vagueHint;
   // The Swedish GEFA vocabulary clue now describes a birthday parcel.
   // Preserve the reviewed anchor for the distinct exercise about giving a book.
   const swedishBookGift = locale === 'sv' && row.entryId === 'is.grammar.16.11';
   if (swedishBookGift) {
    assert.equal(parent.entryId, 'is.ordinary.03.32');
    assert.equal(fragment, "På födelsedagen räcker du över ett paket som någon annan får behålla.");
   }
   const expectedAnchor = definiteNounNumber
    ? definiteNounMeaningAnchor(parent, locale)
    : swedishBookGift ? 'En present.' : fragment;
   // A clue that was read again and replaced later leaves the older, still correct text here.
   const savedAnchor = row.reusedSemanticFragments[locale];
   if (!['sv', 'en'].includes(locale) || !wasReplaced(bank, locale, savedAnchor, expectedAnchor)) assert.equal(savedAnchor, expectedAnchor);
   assert(row.pairs[locale].vagueHint.includes(savedAnchor),'Missing meaning anchor');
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
module.exports={compileGrammar};
