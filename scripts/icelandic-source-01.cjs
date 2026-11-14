const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {root,loadTS}=require('./content-tools.cjs');
const {exerciseHint}=loadTS('src/content/exercises.ts');
const {formatHintText}=loadTS('src/content/hintOrthography.ts');
const {normalizeAnswer}=loadTS('src/content/validation.ts');
function compile(source,bank){
 assert.equal(source.stage,'ordinary-source-candidate-not-runtime');
 assert.equal(source.alphabet,'AÁBDÐEÉFGHIÍJKLMNOÓPRSTUÚVXYÝÞÆÖ');
 assert.equal(new Set([...source.alphabet]).size,32);
 const locales=Object.keys(bank.languageVariants);assert.deepEqual(source.clueLocales,[...locales,'is']);
 const ids=new Set(),answers=new Set(),levels={};
 const entries=source.rows.map(row=>{
  assert(!ids.has(row.entryId)&&!answers.has(row.displayWord));ids.add(row.entryId);answers.add(row.displayWord);
  assert.equal(row.displayWord,row.displayWord.normalize('NFC').toLocaleUpperCase('is-IS'));
  assert([...row.displayWord].every(letter=>source.alphabet.includes(letter)));
  assert(['easy','medium','hard'].includes(row.level)&&row.levelReason.trim());
  assert(['masculine','feminine','neuter'].includes(row.grammaticalGender));
  assert.deepEqual(row.acceptedAnswers,[row.displayWord]);assert.equal(row.partOfSpeech,'noun');
  assert(row.hint.trim()&&row.vagueHint.trim()&&row.hint!==row.vagueHint);
  const reference=bank.entries.find(e=>e.entryId===row.reusedSupportEvidence.entryId);
  assert(reference&&reference.displayWord===row.reusedSupportEvidence.answer&&reference.language===row.reusedSupportEvidence.language);
  assert.equal(reference.conceptId,row.conceptId);assert.deepEqual(reference.categoryIds,row.categoryIds);
  assert.deepEqual(Object.keys(row.hintTranslations),locales);
  // The runtime adapter applies the established hint orthography rules. Raw
  // source and adapted bank must agree after that same punctuation formatting.
  for(const locale of locales){const actual=exerciseHint(bank,reference,locale),saved=row.hintTranslations[locale];assert(actual&&saved);assert.equal(formatHintText(actual.hint,locale),formatHintText(saved.hint,locale));assert.equal(formatHintText(actual.vagueHint,locale),formatHintText(saved.vagueHint,locale));assert(saved.hint.trim()&&saved.vagueHint.trim()&&saved.hint!==saved.vagueHint);}
  levels[row.entryId]={word:row.displayWord,level:row.level};
  return {entryId:row.entryId,conceptId:row.conceptId,language:'is',categoryIds:[...row.categoryIds],displayWord:row.displayWord,acceptedAnswers:[...row.acceptedAnswers],hint:row.hint,vagueHint:row.vagueHint,hintTranslations:structuredClone(row.hintTranslations),partOfSpeech:'noun',grammaticalGender:row.grammaticalGender,grammaticalNumber:'singular',exerciseType:'vocabulary',inputAlphabetId:'is',reviewStatus:'draft',difficulty:row.level,learningGoals:[]};
 });
 assert.equal(entries.length,24);return{stage:source.stage,visibleInLanguageOptions:false,publishedEntries:0,entries,levels:{is:levels},languageDefinition:{locale:'is-IS',name:'Íslenska',alphabet:source.alphabet},clueLocales:source.clueLocales};
}
function candidatePair(candidate,entryId,locale){
 const entry=candidate.entries.find(e=>e.entryId===entryId);assert(entry,'Unknown Icelandic candidate');
 if(locale==='is')return{hint:entry.hint,vagueHint:entry.vagueHint};
 assert(candidate.clueLocales.includes(locale),'Unavailable clue locale');const pair=entry.hintTranslations[locale];assert(pair);return pair;
}
function candidateAnswerMatches(candidate,entryId,value){const entry=candidate.entries.find(e=>e.entryId===entryId);assert(entry,'Unknown Icelandic candidate');const normalize=text=>normalizeAnswer(text,'is',candidate.languageDefinition.locale);return entry.acceptedAnswers.some(answer=>normalize(answer)===normalize(value));}
module.exports={compile,candidatePair,candidateAnswerMatches};
if(require.main===module){const s=JSON.parse(fs.readFileSync(path.join(root,'content/source/icelandic-01.json'),'utf8'));const b=JSON.parse(fs.readFileSync(path.join(root,'src/content/published.json'),'utf8'));const c=compile(s,b);console.log(JSON.stringify({stagedEntries:c.entries.length,publishedEntries:0,sourcePairs:c.entries.length*c.clueLocales.length,visible:false,explicitLevelMappings:Object.keys(c.levels.is).length}));}
