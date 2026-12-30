const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {root,loadTS,validation}=require('./content-tools.cjs');
const {exerciseHint}=loadTS('src/content/exercises.ts');
const {formatHintText}=loadTS('src/content/hintOrthography.ts');
const {normalizeAnswer}=loadTS('src/content/validation.ts');
// Decisions from #70 (answer leaks) and #398 (Swedish clue quality).
// A revision must match both the current reference and the reviewed wording.
const reviewedSupportRevisions = new Map([
 ['is.ordinary.01.07/sv/vagueHint', {
  referenceId: 'danish.vocabulary.0007',
  reference: "En varm tröja kan börja sin resa när djurets päls klipps.",
  reviewed: "En varm tröja kan börja sin resa när ullen klipps på ängen.",
 }],
 ['is.ordinary.03.21/sv/hint', {
  referenceId: 'legacy.en.0361',
  reference: "Göra rent och snyggt.",
  reviewed: "Ta bort smuts i ett rum eller på en plats.",
 }],
 ['is.ordinary.03.21/en/hint', {
  referenceId: 'legacy.en.0361',
  reference: "Make things neat and tidy.",
  reviewed: "Remove dirt from a room or place.",
 }],
 ['is.ordinary.03.21/fi/hint', {
  referenceId: 'legacy.en.0361',
  reference: "Poistaa likaa ja laittaa tavaroita järjestykseen.",
  reviewed: "Poistaa likaa huoneesta tai paikasta.",
 }],
 ['is.ordinary.03.21/fi/vagueHint', {
  referenceId: 'legacy.en.0361',
  reference: "Tämän jälkeen huone voi näyttää siistiltä.",
  reviewed: "Työn jälkeen pöydän alla ei ole murusia, ja liina täytyy huuhdella.",
 }],
 ['is.ordinary.03.25/es/vagueHint', {
  referenceId: 'legacy.en.0365',
  reference: "No tienes flauta, pero con los labios fruncidos consigues las notas de la melodía.",
  reviewed: "Sin ningún instrumento, con los labios fruncidos consigues las notas de la melodía.",
 }],
 ['is.ordinary.03.27/sv/vagueHint', {
  referenceId: 'beginner.en.20261104.verb.talk',
  reference: "Ett samtal.",
  reviewed: "Två vänner turas om att berätta om sin dag.",
 }],
 ['is.ordinary.03.32/sv/vagueHint', {
  referenceId: 'beginner.en.20261104.verb.give',
  reference: "En present.",
  reviewed: "På födelsedagen räcker du över ett paket som någon annan får behålla.",
 }],
 ['is.ordinary.07.01/fi/vagueHint', {
  referenceId: 'legacy.en.0297',
  reference: "Hänen lapsensa voi kutsua häntä myös sanalla mamma.",
  reviewed: "Lapsi voi kutsua äitiään tällä tutulla nimellä.",
 }],
 ['is.ordinary.11.28/sv/hint', {
  referenceId: 'legacy.en.0041',
  reference: "Simmar i kallt vatten.",
  reviewed: "Ett havsdjur med simfötter som ofta vilar på klippor eller is.",
 }],
 ['is.ordinary.19.12/sv/hint', {
  referenceId: 'legacy.en.0507',
  reference: "En finare halsprydnad av tyg, som en äldre typ av slips.",
  reviewed: "En lång, smal tygremsa som knyts runt halsen över en skjorta.",
 }],
 // #403: Swedish direct clues adopted in #476.
 ['is.ordinary.02.16/sv/hint', {
  referenceId: 'legacy.en.0188',
  reference: "Den lyser upp rummet.",
  reviewed: "En sak som du kan tända för att få belysning, till exempel på ett skrivbord eller i taket.",
 }],
 ['is.ordinary.02.45/sv/hint', {
  referenceId: 'legacy.en.0209',
  reference: "Man ringer med den.",
  reviewed: "En apparat som du kan ringa med för att prata med någon på en annan plats.",
 }],
 ['is.ordinary.09.09/sv/hint', {
  referenceId: 'legacy.en.0109',
  reference: "Knaprigt och torrt bakverk.",
  reviewed: "Ett litet, tunt och sprött bakverk som kan vara sött eller salt.",
 }],
 ['is.ordinary.09.17/sv/hint', {
  referenceId: 'legacy.en.0218',
  reference: "Håller dig varm.",
  reviewed: "Ett mjukt stycke tyg som du lägger över kroppen för att hålla dig varm.",
 }],
 ['is.ordinary.09.19/sv/hint', {
  referenceId: 'legacy.en.0568',
  reference: "Man går på det inomhus.",
  reviewed: "Den nedersta ytan i ett rum, som du står och går på.",
 }],
 ['is.ordinary.09.20/sv/hint', {
  referenceId: 'legacy.en.0569',
  reference: "Mjuk möbel att sitta i.",
  reviewed: "En mjuk sittmöbel med ryggstöd och plats för flera personer bredvid varandra.",
 }],
 ['is.ordinary.11.01/sv/hint', {
  referenceId: 'legacy.en.0009',
  reference: "Den väcker oss på morgonen.",
  reviewed: "En hanne bland hönsen som kan ha stor kam och gala högt.",
 }],
 ['is.ordinary.11.02/sv/hint', {
  referenceId: 'legacy.en.0010',
  reference: "Ett mindre klövdjur som ofta hålls på gårdar.",
  reviewed: "Ett mindre klövdjur på gårdar, ofta med horn och ett litet skägg under hakan.",
 }],
 ['is.ordinary.11.11/sv/hint', {
  referenceId: 'legacy.en.0020',
  reference: "En ung tamfågel som piper och har mjukt dun, ofta gult.",
  reviewed: "En liten unge till en höna, ofta med mjukt gult dun.",
 }],
 ['is.ordinary.11.12/sv/hint', {
  referenceId: 'legacy.en.0021',
  reference: "En fågel som ofta syns nära människor i tät miljö.",
  reviewed: "En fågel som kuttrar och ofta går runt på torg i städer.",
 }],
 ['is.ordinary.15.10/sv/hint', {
  referenceId: 'legacy.en.0472',
  reference: "Att röra kroppen rytmiskt, ofta till musik.",
  reviewed: "En följd av rytmiska steg och kroppsrörelser, ofta till musik.",
 }],
 ['is.ordinary.15.20/sv/hint', {
  referenceId: 'legacy.en.0519',
  reference: "Bakar bröd och kakor.",
  reviewed: "En person som bakar bröd och kakor som yrke.",
 }],
 ['is.ordinary.18.09/sv/hint', {
  referenceId: 'legacy.en.0119',
  reference: "Lång och grön grönsak.",
  reviewed: "En lång grön grönsak med saftigt inre och små mjuka frön, som ofta äts rå.",
 }],
 ['is.ordinary.19.03/sv/hint', {
  referenceId: 'legacy.en.0257',
  reference: "Organ vi andas med.",
  reviewed: "Ett av de två organen i bröstkorgen som fylls med luft när du andas.",
 }],
 ['is.ordinary.19.13/sv/hint', {
  referenceId: 'legacy.en.0508',
  reference: "Håller byxorna uppe.",
  reviewed: "En rem med spänne som träs genom hällorna och håller byxorna uppe.",
 }],
]);
// A clue that was reviewed and replaced later no longer matches the older
// reference text above. Its review successor is the record of that decision.
const reviewSuccessors = new Set(require('../content/source/sync-review-successors.json').entries.map(row => row.entryId));
function referenceWasReviewed(bank, reference, locale) {
 return bank.entries.some(entry => entry.conceptId === reference.conceptId
  && entry.language === locale && reviewSuccessors.has(entry.entryId));
}
// Clues read again on 28 December 2026: a saved text is still correct when exactly
// that text was replaced by the one the reference shows today.
const readClueFiles = ['clue-review-words-20261228.json','clue-review-grammar-20261228.json','british-answer-words.json','clue-review-round3-20261229.json']
 .map(name => path.join(root, 'content/source', name)).filter(file => fs.existsSync(file))
 .map(file => JSON.parse(fs.readFileSync(file, 'utf8'))).map(data => Array.isArray(data) ? data : data.clues);
const britishAnswers = new Map(require('../content/source/british-answer-words.json').words.map(row => [row.entryId, row.american + '|' + row.british]));
const replacements = new WeakMap();
function wasReplaced(bank, locale, saved, current) {
 if (!replacements.has(bank)) {
  const language = new Map(bank.entries.map(entry => [entry.entryId, entry.language])), steps = new Map();
  for (const rows of readClueFiles) for (const row of rows) {
   const locale = language.get(row.entryId), key = locale + '|' + formatHintText(row.previous, locale);
   steps.set(key, [...(steps.get(key) ?? []), formatHintText(row.reviewed, locale)]);
  }
  replacements.set(bank, steps);
 }
 const seen = new Set([saved]);
 for (const text of seen) for (const next of replacements.get(bank).get(locale + '|' + text) ?? []) seen.add(next);
 return seen.has(current);
}
// Swedish and English words show the clue that was read for the word itself.
function isOwnClue(bank, reference, locale, field, text) {
 return ['sv', 'en'].includes(locale) && ['sv', 'en'].includes(reference.language) && reference.language !== locale
  && bank.entries.some(entry => entry.conceptId === reference.conceptId && entry.language === locale && formatHintText(entry[field], locale) === text);
}
// Themes that were added to existing Swedish and English words afterwards.
const laterThemes=new Set(require('../content/source/everyday-themes.json').map(theme=>theme.id));
function compile(source,bank){
 assert.equal(source.stage,'ordinary-source-candidate-not-runtime');
 assert.equal(source.wordLanguage,'is');assert.equal(source.locale,'is-IS');
 assert.equal(source.publishedEntries,0);assert.equal(source.visibleInLanguageOptions,false);
 assert(Number.isInteger(source.stagedEntries)&&source.stagedEntries>0);
 assert.equal(source.alphabet,'AÁBDÐEÉFGHIÍJKLMNOÓPRSTUÚVXYÝÞÆÖ');
 assert.equal(new Set([...source.alphabet]).size,32);
 const locales=Object.keys(bank.languageVariants);assert.deepEqual(source.clueLocales,[...locales,'is']);
 const original=source.supportPairOrigin==='original-model-authored';
 const ids=new Set(),answers=new Set(),levels={};
 const entries=source.rows.map(row=>{
  assert(!ids.has(row.entryId)&&!answers.has(row.displayWord));ids.add(row.entryId);answers.add(row.displayWord);
  assert.equal(row.displayWord,row.displayWord.normalize('NFC').toLocaleUpperCase('is-IS'));
  assert([...row.displayWord].every(letter=>source.alphabet.includes(letter)));
  assert(['easy','medium','hard'].includes(row.level)&&row.levelReason.trim());
  assert(['noun','verb','adjective'].includes(row.partOfSpeech));
  if(row.partOfSpeech==='noun'){assert(['masculine','feminine','neuter'].includes(row.grammaticalGender));assert(['singular','plural'].includes(row.grammaticalNumber??'singular'));}
  else if(row.partOfSpeech==='verb'){assert.equal(row.verbForm,'infinitive');assert(row.answerFormInstruction?.trim());assert.equal(row.grammaticalGender,undefined);assert.equal(row.grammaticalNumber,undefined);}
  else {
   assert.equal(row.grammaticalGender,'masculine');assert.equal(row.grammaticalNumber,'singular');
   assert.equal(row.grammaticalCase,'nominative');assert.equal(row.adjectiveDegree,'positive');assert.equal(row.adjectiveInflection,'strong');
   assert(row.answerFormInstruction?.trim());assert.equal(row.verbForm,undefined);
  }
  if(row.partOfSpeech!=='noun'){
   assert.deepEqual(Object.keys(row.answerFormInstructions),source.clueLocales);
   assert(Object.values(row.answerFormInstructions).every(text=>text.trim()));
   assert.equal(row.answerFormInstructions.is,row.answerFormInstruction);
  }
  assert.deepEqual(row.acceptedAnswers,[row.displayWord]);
  assert(row.hint.trim()&&row.vagueHint.trim()&&row.hint!==row.vagueHint);
  if (original) {
   assert.equal(row.originalPairEvidence?.origin,'original-model-authored');
   assert.deepEqual(row.originalPairEvidence.reviewedLocales,source.clueLocales);
   assert.equal(row.originalPairEvidence.independentNativeAcceptance,false);
   assert.deepEqual(Object.keys(row.hintTranslations),locales);
   for(const pair of [{hint:row.hint,vagueHint:row.vagueHint},...Object.values(row.hintTranslations)]){
    assert(pair.hint.trim()&&pair.vagueHint.trim()&&pair.hint!==pair.vagueHint);
    for(const text of [pair.hint,pair.vagueHint]){
     const tokens=normalizeAnswer(text,'is',source.locale).match(/[\p{L}\p{M}]+/gu)??[];
     assert(!tokens.includes(row.displayWord),'Clue reveals the Icelandic answer');
    }
   }
  } else {
   const reference=bank.entries.find(e=>e.entryId===row.reusedSupportEvidence.entryId);
   assert(reference&&(reference.displayWord===row.reusedSupportEvidence.answer||britishAnswers.get(reference.entryId)===row.reusedSupportEvidence.answer+'|'+reference.displayWord)&&reference.language===row.reusedSupportEvidence.language);
   assert.equal(reference.partOfSpeech,row.partOfSpeech);assert.equal(reference.exerciseType,'vocabulary');
   assert.equal(reference.conceptId,row.conceptId);assert.deepEqual(reference.categoryIds.filter(id=>!laterThemes.has(id)),row.categoryIds);
   assert.deepEqual(Object.keys(row.hintTranslations),locales);
   // The runtime adapter applies the established hint orthography rules. Raw
   // source and adapted bank must agree after that same punctuation formatting.
   for (const locale of locales) {
    const actual = exerciseHint(bank, reference, locale), saved = row.hintTranslations[locale];
    assert(actual && saved);
    assert(saved.hint.trim() && saved.vagueHint.trim() && saved.hint !== saved.vagueHint);
    for (const field of ['hint', 'vagueHint']) {
     const key = `${row.entryId}/${locale}/${field}`;
     const revision = reviewedSupportRevisions.get(key);
     const referenceText = formatHintText(actual[field], locale);
     const savedText = formatHintText(saved[field], locale);
     if (revision) {
      assert.equal(reference.entryId, revision.referenceId, key);
      if (!referenceWasReviewed(bank, reference, locale) && !isOwnClue(bank, reference, locale, field, referenceText)) assert.equal(referenceText, revision.reference, key + ' reference changed');
      assert.equal(savedText, revision.reviewed, key + ' reviewed clue changed');
     } else {
      if (!wasReplaced(bank, locale, savedText, referenceText) && !isOwnClue(bank, reference, locale, field, referenceText)) assert.equal(referenceText, savedText, key);
     }
    }
   }
  }
  levels[row.entryId]={word:row.displayWord,level:row.level};
  const grammar=row.partOfSpeech==='noun'?{grammaticalGender:row.grammaticalGender,grammaticalNumber:row.grammaticalNumber??'singular'}:row.partOfSpeech==='verb'?{verbForm:'infinitive',answerFormInstruction:row.answerFormInstruction}:{grammaticalGender:row.grammaticalGender,grammaticalNumber:row.grammaticalNumber,grammaticalCase:row.grammaticalCase,adjectiveDegree:row.adjectiveDegree,adjectiveInflection:row.adjectiveInflection,answerFormInstruction:row.answerFormInstruction};
  return {entryId:row.entryId,conceptId:row.conceptId,language:'is',categoryIds:[...row.categoryIds],displayWord:row.displayWord,acceptedAnswers:[...row.acceptedAnswers],hint:row.hint,vagueHint:row.vagueHint,hintTranslations:structuredClone(row.hintTranslations),partOfSpeech:row.partOfSpeech,...grammar,...(row.partOfSpeech==='noun'?{}:{answerFormInstructions:structuredClone(row.answerFormInstructions)}),exerciseType:'vocabulary',inputAlphabetId:'is',reviewStatus:'draft',difficulty:row.level,learningGoals:[]};
 });
 assert.equal(entries.length,source.stagedEntries);
 assert.equal(source.newNativePairs,entries.length);
 if(original){
  assert.equal(source.reusedSupportPairs,0);
  assert.equal(source.newAuthoredSupportPairs,entries.length*locales.length);
 }else assert.equal(source.reusedSupportPairs,entries.length*locales.length);
 assert.equal(source.sourcePairs,entries.length*(locales.length+1));
 return{stage:source.stage,visibleInLanguageOptions:false,publishedEntries:0,entries,levels:{is:levels},languageDefinition:{locale:'is-IS',name:'Íslenska',alphabet:source.alphabet},clueLocales:source.clueLocales};
}
function compileSources(sources,bank){
 assert(sources.length>0);const ids=new Set(),answers=new Set(),entries=[],levels={};
 const candidates=sources.map(source=>compile(source,bank));
 for(const candidate of candidates){
  assert.deepEqual(candidate.clueLocales,candidates[0].clueLocales);
  for(const entry of candidate.entries){
   assert(!ids.has(entry.entryId),'Duplicate candidate ID across source blocks');
   assert(!answers.has(entry.displayWord),'Duplicate candidate answer across source blocks');
   ids.add(entry.entryId);answers.add(entry.displayWord);entries.push(entry);levels[entry.entryId]=candidate.levels.is[entry.entryId];
  }
 }
 return{...candidates[0],entries,levels:{is:levels}};
}
function candidatePair(candidate,entryId,locale){
 const entry=candidate.entries.find(e=>e.entryId===entryId);assert(entry,'Unknown Icelandic candidate');
 if(locale==='is')return{hint:entry.hint,vagueHint:entry.vagueHint};
 assert(candidate.clueLocales.includes(locale),'Unavailable clue locale');const pair=entry.hintTranslations[locale];assert(pair);return pair;
}
function candidateAnswerMatches(candidate,entryId,value){const entry=candidate.entries.find(e=>e.entryId===entryId);assert(entry,'Unknown Icelandic candidate');const normalize=text=>normalizeAnswer(text,'is',candidate.languageDefinition.locale);return entry.acceptedAnswers.some(answer=>normalize(answer)===normalize(value));}
function candidateAnswerInstruction(candidate,entryId,locale){
 const entry=candidate.entries.find(e=>e.entryId===entryId);assert(entry,'Unknown Icelandic candidate');
 assert(candidate.clueLocales.includes(locale),'Unavailable instruction locale');
 assert(['verb','adjective'].includes(entry.partOfSpeech),'No special answer-form instruction');
 const text=entry.answerFormInstructions?.[locale];assert(text?.trim(),'Missing localized answer instruction');return text;
}
function compileIcelandicFoodPluralsDraft(bank) {
 const parentSources = [
  require('../content/source/icelandic-02.json'),
  require('../content/source/icelandic-09.json'),
  require('../content/source/icelandic-18.json'),
  require('../content/source/icelandic-food-plurals-parent-20261203.json'),
 ];
 const parents = compileSources(parentSources,bank);
 const source = require('../content/source/icelandic-food-plurals-grammar-20261203.json');
 const parentIds = new Set(source.rows.map(row=>row.baseEntryId));
 const vocabulary = {...parents,
  entries:parents.entries.filter(entry=>parentIds.has(entry.entryId)),
  levels:{is:Object.fromEntries(Object.entries(parents.levels.is).filter(([id])=>parentIds.has(id)))},
 };
 const {compileGrammar} = require('./icelandic-grammar-source-05.cjs');
 return {vocabulary,grammar:compileGrammar(source,vocabulary,bank)};
}

// Check the saved sources during the build without adding a language or entries to the runtime bank.
function validateIcelandicDraftCatalog(bank) {
 const vocabularyBlocks=[246,248,249,250,252,253,255,257,259];
 const grammarBlocks=[247,251,254,256,258,260];
 const readSource=block=>JSON.parse(fs.readFileSync(path.join(root,`content/source/icelandic-${block}.json`),'utf8'));
 const vocabulary=compileSources(vocabularyBlocks.map(readSource),bank);
 const {compileGrammar}=require('./icelandic-grammar-source-05.cjs');
 const grammar=grammarBlocks.flatMap(block=>compileGrammar(readSource(block),vocabulary,bank).entries);
 const foodPlurals=compileIcelandicFoodPluralsDraft(bank);
 const entries=[...vocabulary.entries,...grammar,...foodPlurals.vocabulary.entries,...foodPlurals.grammar.entries];
 const ids=new Set(bank.entries.map(e=>e.entryId));
 for(const entry of entries){
  assert(!ids.has(entry.entryId),`Duplicate Icelandic draft ID: ${entry.entryId}`);
  ids.add(entry.entryId);
 }
 const icelandicLabels={
  nature:'Náttúra',
  food:'Matur og eldhús',
  'legacy-53616b6572':'Hlutir',
  'legacy-53706f7274':'Íþróttir',
  'legacy-4b6cc3a4646572':'Fatnaður',
 };
 const categoryIds=new Set(entries.flatMap(entry=>entry.categoryIds));
 const categories=[...categoryIds].map(id=>{
  const category=bank.categories.find(candidate=>candidate.id===id);
  assert(category&&icelandicLabels[id],`Missing Icelandic draft category or label: ${id}`);
  return{...category,labels:{...category.labels,is:icelandicLabels[id]}};
 });
 const packageData={
  schemaVersion:1,packageId:'icelandic-ordinary-draft',status:'draft',
  languageVariants:{...bank.languageVariants,is:{...vocabulary.languageDefinition,script:'Latn'}},
  categories,
  // The catalog schema uses two hint difficulties. The three gameplay levels
  // stay in the compiled draft's level map.
  entries:entries.map(entry=>({...entry,difficulty:entry.difficulty==='easy'?'easy':'hard'})),
 };
 const result=validation.validatePackage(packageData,{allowIcelandicDraft:true});
 assert(result.valid,JSON.stringify(result.issues));
 return{vocabulary,grammar};
}
module.exports={wasReplaced,compile,compileSources,candidatePair,candidateAnswerMatches,candidateAnswerInstruction,compileIcelandicFoodPluralsDraft,validateIcelandicDraftCatalog};
if(require.main===module){const s=JSON.parse(fs.readFileSync(path.join(root,'content/source/icelandic-01.json'),'utf8'));const b=JSON.parse(fs.readFileSync(path.join(root,'src/content/published.json'),'utf8'));const c=compile(s,b);console.log(JSON.stringify({stagedEntries:c.entries.length,publishedEntries:0,sourcePairs:c.entries.length*c.clueLocales.length,visible:false,explicitLevelMappings:Object.keys(c.levels.is).length}));}
