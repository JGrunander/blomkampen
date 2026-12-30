const fs=require('node:fs'),path=require('node:path');
const {root,readBank,assertValid,validation,loadTS}=require('./content-tools.cjs');
// Apply reviewed editorial corrections before validation and publication.
require('./review-existing-content.cjs').applyToCatalog(root);
const rawBank=readBank();
const {applyGrammarReview}=loadTS('src/content/grammarReview.ts');
const foundation=JSON.parse(fs.readFileSync(path.join(root,'src/content/reviews/grammar-foundation.json'),'utf8'));
const finnishContinuation=JSON.parse(fs.readFileSync(path.join(root,'src/content/reviews/finnish-continuation-2026-11-06.json'),'utf8'));
const finnishContinuation02=JSON.parse(fs.readFileSync(path.join(root,'src/content/reviews/finnish-continuation-02-2026-11-06.json'),'utf8'));
const finnishContinuation03=JSON.parse(fs.readFileSync(path.join(root,'src/content/reviews/finnish-continuation-03-2026-11-06.json'),'utf8'));
const finnishContinuation04=JSON.parse(fs.readFileSync(path.join(root,'src/content/reviews/finnish-continuation-04-2026-11-06.json'),'utf8'));
const reviewedBank=applyGrammarReview(applyGrammarReview(applyGrammarReview(applyGrammarReview(applyGrammarReview(rawBank,foundation),finnishContinuation),finnishContinuation02),finnishContinuation03),finnishContinuation04);
const finnishBank=require('./finnish-final-coverage.cjs').applyCoverageReview(reviewedBank);
const norwegianBank=require('./norwegian-bokmal-01.cjs').applyNorwegianBokmal(finnishBank);
const danishBase=require('./danish-02.cjs').applyDanish(norwegianBank);
const danishFood=require('./danish-03.cjs').applyDanishFood(danishBase);
const danishNature=require('./danish-05.cjs').applyDanishNature(danishFood);
const danishSchool=require('./danish-06.cjs').applyDanishSchool(danishNature);
const danishObjects=require('./danish-07.cjs').applyDanishObjects(danishSchool);
const danishAnimals=require('./danish-08.cjs').applyDanishAnimals(danishObjects);
const danishAnimalRemainder=require('./danish-09.cjs').applyDanishAnimalRemainder(danishAnimals);
const danishColors=require('./danish-10.cjs').applyDanishColors(danishAnimalRemainder);
const danishBody=require('./danish-11.cjs').applyDanishBody(danishColors);
const danishClothing=require('./danish-12.cjs').applyDanishClothing(danishBody);
const danishHome=require('./danish-13.cjs').applyDanishHome(danishClothing);
const danishScopes=require('./danish-14.cjs').applyDanishScopes(danishHome);
const danishFamily=require('./danish-15.cjs').applyDanishFamily(danishScopes);
const danishFamilyScopes=require('./danish-16.cjs').applyDanishFamilyScopes(danishFamily);
const danishFoodRemainder=require('./danish-17.cjs').applyDanishFood(danishFamilyScopes);
const danishSandwichScopes=require('./danish-18.cjs').applyDanishSandwichScopes(danishFoodRemainder);
const danishJobs=require('./danish-19.cjs').applyDanishJobs(danishSandwichScopes);
const danishWood=require('./danish-20.cjs').applyDanishWoodworkingScopes(danishJobs);
const danishStatesSports=require('./danish-21-22.cjs').applyDanishStatesSports(danishWood);
const danishGrief=require('./danish-23.cjs').applyDanishGriefScopes(danishStatesSports);
const danishActions=require('./danish-24.cjs').applyDanishActions(danishGrief);
const danishActionRemainder=require('./danish-25.cjs').applyDanishActionRemainder(danishActions);
const danishActionScopes=require('./danish-26.cjs').applyDanishActionScopes(danishActionRemainder);
const danishNumbers=require('./danish-27.cjs').applyDanishNumbers(danishActionScopes);
const danishNatureRemainder=require('./danish-28.cjs').applyDanishNature(danishNumbers);
const danishThingsRemainder=require('./danish-29.cjs').applyDanishThingsRemainder(danishNatureRemainder);
const danishVehicles=require('./danish-30.cjs').applyDanishVehicleScopes(danishThingsRemainder);
const danishSchoolRemainder=require('./danish-31.cjs').applyDanishSchoolRemainder(danishVehicles);
const danishSchoolScopes=require('./danish-32.cjs').applyDanishSchoolScopes(danishSchoolRemainder);
const danishHolidays=require('./danish-33.cjs').applyDanishHolidays(danishSchoolScopes);
const danishHolidayScopes=require('./danish-34.cjs').applyDanishHolidayScopes(danishHolidays);
const danishProperties=require('./danish-35.cjs').applyDanishProperties(danishHolidayScopes);
const danishPropertyRemainder=require('./danish-36.cjs').applyDanishPropertyRemainder(danishProperties);
const danishExpressions=require('./danish-37.cjs').applyDanishExpressions(danishPropertyRemainder);
const danishPopNames=require('./danish-38.cjs').applyDanishPopNames(danishExpressions);
const danishDisneyNames=require('./danish-39.cjs').applyDanishDisneyNames(danishPopNames);
const danishFilmTitles=require('./danish-40.cjs').applyDanishFilmTitles(danishDisneyNames);
const danishTv=require('./danish-41.cjs').applyDanishTv(danishFilmTitles);
const danishSeries=require('./danish-42.cjs').applyDanishSeries(danishTv);
const danishFrost=require('./danish-43.cjs').applyDanishFrost(danishSeries);
const danishPotter=require('./danish-44.cjs').applyDanishPotter(danishFrost);
const danishGeography=require('./danish-45.cjs').applyDanishGeography(danishPotter);
const danishOrdinals=require('./danish-46.cjs').applyDanishOrdinals(danishGeography);
const danishBabblarna=require('./danish-47.cjs').applyDanishBabblarna(danishOrdinals);
const danishAfrica=require('./danish-48.cjs').applyDanishAfrica(danishBabblarna);
const danishEuropeCountries=require('./danish-49.cjs').applyDanishEuropeCountries(danishAfrica);
const danishEuropeCapitals=require('./danish-50.cjs').applyDanishEuropeCapitals(danishEuropeCountries);
const danishBuildings=require('./danish-51.cjs').applyDanishBuildings(danishEuropeCapitals);
const danishGrammar=require('./danish-52.cjs').applyDanishGrammar(danishBuildings);
const danishNursery=require('./danish-53.cjs').applyDanishNurseryAndDuration(danishGrammar);
const danishTenses=require('./danish-54.cjs').applyDanishTenseSupport(danishNursery);
const danishCjk=require('./danish-55.cjs').applyDanishCjkSongSupport(danishTenses);
const danishFoundation=require('./danish-56.cjs').applyDanishFoundationSupport(danishCjk);
const danishFrench=require('./danish-57.cjs').applyDanishFrenchSupport(danishFoundation);
const danishCjkGrammar=require('./danish-58.cjs').applyDanishCjkGrammarSupport(danishFrench);
const danishSigns=require('./danish-59.cjs').applyDanishSwedishSignSupport(danishCjkGrammar);
const danishLyrics=require('./danish-60.cjs').applyDanishLyricSupport(danishSigns);
const danishSemantics=require('./danish-61.cjs').applyDanishSemanticSupport(danishLyrics);
const danishPrepositions=require('./danish-62.cjs').applyDanishPrepositionSupport(danishSemantics);
const danishPreposition63=require('./danish-63.cjs').applyDanishPrepositionSupport63(danishPrepositions);
const danishDeterminers64=require('./danish-64.cjs').applyDanishPrepositionSupport64(danishPreposition63);
const danishVerbs65=require('./danish-65.cjs').applyDanishPrepositionSupport65(danishDeterminers64);
const danishCjk66=require('./danish-66.cjs').applyDanishPrepositionSupport66(danishVerbs65);
const danishAdjectives67=require('./danish-67.cjs').applyDanishPrepositionSupport67(danishCjk66);
const danishMeanings68=require('./danish-68.cjs').applyDanishPrepositionSupport68(danishAdjectives67);
const danishMeanings69=require('./danish-69.cjs').applyDanishPrepositionSupport69(danishMeanings68);
const danishVocabulary70=require('./danish-70.cjs').applyDanishVocabularySupport70(danishMeanings69);
const danishVocabulary71=require('./danish-71.cjs').applyDanishVocabularySupport71(danishVocabulary70);
const danishLinks72=require('./danish-72.cjs').applyDanishLexicalLinks72(danishVocabulary71);
const danishGender73=require('./danish-73.cjs').applyDanishGender73(danishLinks72);
const danishLexical74=require('./danish-74.cjs').applyDanishLexicalRemainder74(danishGender73);
const danishBeginner75=require('./danish-75.cjs').applyDanishBeginnerReview75(danishLexical74);
const finnishGrammar01=require('./finnish-grammar-expansion-01.cjs').applyFinnishGrammarExpansion01(danishBeginner75);
const finnishGrammar02=require('./finnish-grammar-expansion-02.cjs').applyFinnishGrammarExpansion02(finnishGrammar01);
const finnishGrammar03=require('./finnish-grammar-expansion-03.cjs').applyFinnishGrammarExpansion03(finnishGrammar02);
const norwegianGrammar01=require('./norwegian-grammar-expansion-01.cjs').applyNorwegianGrammarExpansion01(finnishGrammar03);
const norwegianGrammar02=require('./norwegian-grammar-expansion-02.cjs').applyNorwegianGrammarExpansion02(norwegianGrammar01);
const norwegianGrammar03=require('./norwegian-grammar-expansion-03.cjs').applyNorwegianGrammarExpansion03(norwegianGrammar02);
const danishGrammar01=require('./danish-grammar-expansion-01.cjs').applyDanishGrammarExpansion01(norwegianGrammar03);
const danishGrammar02=require('./danish-grammar-expansion-02.cjs').applyDanishGrammarExpansion02(danishGrammar01);
const danishGrammar03=require('./danish-grammar-expansion-03.cjs').applyDanishGrammarExpansion03(danishGrammar02);
const danishBeginner76=require('./danish-76.cjs').applyDanishBeginnerReview76(danishGrammar03);
const danishVocabulary78=require('./danish-78.cjs').applyDanishVocabulary78(danishBeginner76);
const danishVocabulary79=require('./danish-79.cjs').applyDanishVocabulary79(danishVocabulary78);
const danishVocabulary80=require('./danish-80.cjs').applyDanishVocabulary80(danishVocabulary79);
const danishVocabulary81=require('./danish-81.cjs').applyDanishVocabulary81(danishVocabulary80);
const danishVocabulary82=require('./danish-82.cjs').applyDanishVocabulary82(danishVocabulary81);
const danishReview83=require('./danish-83.cjs').applyDanishReview83(danishVocabulary82);
const danishVocabulary84=require('./danish-84.cjs').applyDanishVocabulary84(danishReview83);
const danishReview85=require('./danish-85.cjs').applyDanishReview85(danishVocabulary84);
const danishVocabulary86=require('./danish-86.cjs').applyDanishVocabulary86(danishReview85);
const danishVocabulary87=require('./danish-87.cjs').applyDanishVocabulary87(danishVocabulary86);
const danishVocabulary88=require('./danish-88.cjs').applyDanishVocabulary88(danishVocabulary87);
const danishVocabulary89=require('./danish-89.cjs').applyDanishVocabulary89(danishVocabulary88);
const danishReview90=require('./danish-90.cjs').applyDanishReview90(danishVocabulary89);
const danishGrammar04=require('./danish-grammar-expansion-04.cjs').applyDanishGrammarExpansion04(danishReview90);
const danishSemantic91=require('./danish-91.cjs').applyDanishSemantic91(danishGrammar04);
const danishLinks93=require('./danish-93.cjs').applyDanishLinks93(danishSemantic91);
const danishTV94=require('./danish-94.cjs').applyDanishTV94(danishLinks93);
const danishContext95=require('./danish-95.cjs').applyDanishContext95(danishTV94);
const danishContext96=require('./danish-96.cjs').applyDanishContext96(danishContext95);
const danishScope97=require('./danish-97.cjs').applyDanishScope97(danishContext96);
const danishCoverage98=require('./danish-98.cjs').applyDanishCoverage98(danishScope97);
const danishPlural99=require('./danish-99.cjs').applyDanishPlural99(danishCoverage98);
const danishMotion100=require('./danish-100.cjs').applyDanishMotion100(danishPlural99);const danishContext101=require('./danish-101.cjs').applyDanishContext101(danishMotion100);const danishHam102=require('./danish-102.cjs').applyDanishHam102(danishContext101);const danishBread103=require('./danish-103.cjs').applyDanishBread103(danishHam102);const danishDuration104=require('./danish-104.cjs').applyDanishDuration104(danishBread103);const danishOpenBread105=require('./danish-105.cjs').applyDanishOpenBread105(danishDuration104);const danishVerbs106=require('./danish-106.cjs').applyDanishVerbs106(danishOpenBread105);const danishNursery108=require('./danish-108.cjs').apply108(danishVerbs106);const danishNursery109=require('./danish-109.cjs').apply109(danishNursery108);const danishNursery110=require('./danish-110.cjs').apply110(danishNursery109);const danishTV111=require('./danish-111.cjs').apply111(danishNursery110);const danishNursery112=require('./danish-112.cjs').apply112(danishTV111);const danishNursery113=require('./danish-113.cjs').apply113(danishNursery112);const danishSemantic115=require('./danish-115.cjs').apply(danishNursery113);const danishNursery116=require('./danish-116.cjs').apply(danishSemantic115);const danishContext117=require('./danish-117.cjs').apply(danishNursery116);const bank=require('./danish-129.cjs').apply(require('./danish-128.cjs').apply(require('./danish-127.cjs').apply(require('./danish-126.cjs').apply(require('./danish-125.cjs').apply(require('./danish-124.cjs').apply(require('./danish-123.cjs').apply(require('./danish-122.cjs').apply(require('./danish-121.cjs').apply(require('./danish-120.cjs').apply(require('./danish-119.cjs').apply(require('./danish-118.cjs').apply(danishContext117))))))))))));bank.entries=require('./danish-130.cjs').apply(bank).entries;require('./norwegian-legacy-nursery-clues-01.cjs').apply(bank);require('./norwegian-legacy-nursery-clues-02.cjs').apply(bank);require('./danish-131.cjs').apply(bank);require('./danish-132.cjs').apply(bank);require('./danish-133.cjs').apply(bank);require('./danish-134.cjs').apply(bank);require('./danish-135.cjs').apply(bank);
require('./danish-136.cjs').apply(bank);
require('./danish-137.cjs').apply(bank);
require('./danish-138.cjs').apply(bank);
require('./danish-139.cjs').apply(bank);
require('./danish-140.cjs').apply(bank);
require('./danish-141.cjs').apply(bank);
require('./danish-143.cjs').apply(bank);
require('./danish-144.cjs').apply(bank);
require('./danish-145.cjs').apply(bank);
require('./danish-147.cjs').apply(bank);
require('./danish-148.cjs').apply(bank);
require('./danish-149.cjs').apply(bank);
require('./danish-150.cjs').apply(bank);
require('./danish-151.cjs').apply(bank);
require('./danish-152.cjs').apply(bank);
require('./danish-153.cjs').apply(bank);
require('./danish-154.cjs').apply(bank);
require('./danish-155.cjs').apply(bank);
require('./danish-156.cjs').apply(bank);
require('./danish-158.cjs').apply(bank);
require('./danish-159.cjs').apply(bank);
require('./danish-160.cjs').apply(bank);
require('./danish-161.cjs').apply(bank);
require('./danish-162.cjs').apply(bank);
require('./danish-163.cjs').apply(bank);
require('./danish-164.cjs').apply(bank);
require('./danish-165.cjs').apply(bank);
require('./danish-166.cjs').apply(bank);
require('./danish-167.cjs').apply(bank);
require('./danish-168.cjs').apply(bank);
require('./danish-170.cjs').apply(bank);
require('./danish-171.cjs').apply(bank);
require('./danish-172.cjs').apply(bank);
require('./apply-nb-da-clue-repairs.cjs').apply(bank);
const commonSignClues = require('../content/source/swedish-common-sign-clues.json');
const {addReviewedSwedishPeerEntries, buildIcelandicOrdinaryPilot} = require('./icelandic-ordinary-pilot-runtime.cjs');
addReviewedSwedishPeerEntries(bank);
const { commonSignCards } = loadTS('src/content/media.ts');
for (const card of commonSignCards) {
 const mediaId = 'sv-word-sign.' + card.word;
 const imagePath = path.join(root, 'public/sign-language/words', card.image);
 if (!fs.existsSync(imagePath)) throw Error('Missing Swedish sign image: ' + card.image);
 if (bank.entries.some(entry => entry.language === 'sv' && entry.requiredMediaId === mediaId)) {
  throw Error('Duplicate Swedish sign: ' + card.word);
 }
 bank.entries.push({
  entryId: 'sv.sign.common.' + path.basename(card.image, '.webp'),
  conceptId: 'sign.shared.' + mediaId,
  language: 'sv',
  categoryIds: ['legacy-5465636b656e737072c3a56b2056616e6c696761'],
  displayWord: card.word,
  acceptedAnswers: [card.word],
  ...commonSignClues[card.word],
  difficulty: 'easy',
  exerciseType: 'swedish-sign',
  exerciseKey: 'swedish-sign.' + card.word,
  reviewStatus: 'published',
  inputAlphabetId: 'sv',
  inputMode: 'alphabet',
  requiredMediaId: mediaId,
  partOfSpeech: card.partOfSpeech,
 });
}
for (const entry of bank.entries) {
 if (entry.exerciseType !== 'swedish-sign' || entry.requiredMediaId !== 'sv-word-sign.' + entry.displayWord) continue;
 const clues = commonSignClues[entry.displayWord];
 if (!clues) continue;
 if (entry.language === 'sv') Object.assign(entry, clues);
 else entry.hintTranslations = { ...entry.hintTranslations, sv: clues };
}
// The Icelandic draft validator checks the historical vocabulary references.
require('./icelandic-source-01.cjs').validateIcelandicDraftCatalog(bank);
require('./added-words.cjs').apply(bank);
const {shareReadClues,applyBritishWords,applyPublishedClueRevisions,applyReadClues} = require('./review-existing-content.cjs');
const launchClueRevisions = require('../content/source/launch-sv-clue-revisions.json');
const {equivalentEntry,sameExercise}=loadTS('src/content/exercises.ts');
applyPublishedClueRevisions(bank, launchClueRevisions, equivalentEntry);
// Clues read by Claude for children aged 7-9. Last, so that no other language changes with them.
applyReadClues(bank, require('../content/source/clue-review-words-20261228.json'));
applyReadClues(bank, require('../content/source/clue-review-grammar-20261228.json'));
applyBritishWords(bank, require('../content/source/british-answer-words.json'));
// Round 3, 29 December 2026: ChatGPT and Claude each suggested easier texts and the best one was chosen.
applyReadClues(bank, require('../content/source/clue-review-round3-20261229.json'));
// The clue card showed and read the internal names of the three English compound categories.
for(const [key,name] of [['OpenCompounds','Open compounds'],['HyphenatedCompounds','Hyphenated compounds'],['ClosedCompounds','Closed compounds']]){
 const category=bank.categories.find(item=>item.filterKey===key);
 if(!category)throw Error('Missing compound category: '+key);
 category.labels.sv=name;category.labels.en=category.labels.en.replace(key,name);
}
console.log('Swedish and English words share '+shareReadClues(bank, sameExercise)+' more read clue pairs');
require('./everyday-words.cjs').apply(bank);
assertValid(bank);
// Keep Chinese input reachable as new reviewed vocabulary is published.
// Use the entry's explicit per-character reading only when alignment is exact.
const readingPath=path.join(root,'src/components/hanziReadings.json');
const readings=JSON.parse(fs.readFileSync(readingPath,'utf8'));
for(const e of bank.entries.filter(e=>e.reviewStatus==='published'&&e.language==='zh-Hans')){
 const chars=Array.from(e.acceptedAnswers[0]);
 const syllables=(e.reading??'').trim().split(/\s+/);
 if(chars.length===syllables.length&&chars.every(c=>/^[\u3400-\u9fff]$/u.test(c))){
  chars.forEach((c,i)=>{const p=syllables[i].toLowerCase().normalize('NFD').replace(/u\u0308/g,'v').replace(/[\u0300-\u036f1-5]/g,'');
   if(/^[a-zv]+$/.test(p)&&!readings[c]?.includes(p))readings[c]=[...(readings[c]??[]),p];});
 }
 for(const c of chars.filter(c=>/^[\u3400-\u9fff]$/u.test(c)))if(!readings[c]?.length)throw Error(`Missing pinyin input reading for ${c}: ${e.entryId}`);
}
fs.writeFileSync(readingPath,JSON.stringify(Object.fromEntries(Object.entries(readings).sort(([a],[b])=>a<b?-1:a>b?1:0)),null,2)+'\n');
const entries=bank.entries.filter(e=>e.reviewStatus==='published').map(({reviewNote,source,partOfSpeechReviewed,categoryLabel,...entry})=>entry);
// Canonical peers already supply native clues through exerciseHint. Avoid shipping
// the identical eight translations on every peer; retain all independent clues
// for legacy variants and language-specific grammar exercises.
const byConcept=new Map();
for(const e of entries){if(!byConcept.has(e.conceptId))byConcept.set(e.conceptId,[]);byConcept.get(e.conceptId).push(e);}
for(const e of entries){
 if(!e.hintTranslations)continue;
 const retained={...e.hintTranslations};
 for(const [language,hint] of Object.entries(retained)){
  const candidates=byConcept.get(e.conceptId).filter(t=>t.language===language&&sameExercise(e,t));
  if(e.translationEntryIds?.[language]&&e.translationEntryIds[language]!==candidates[0]?.entryId)continue;
  if(candidates.length===1&&hint.hint===candidates[0].hint&&hint.vagueHint===candidates[0].vagueHint)delete retained[language];
 }
 if(Object.keys(retained).length)e.hintTranslations=retained;else delete e.hintTranslations;
}
const media=loadTS('src/content/media.ts').availableMediaIds;
const publication=validation.validatePackage({...bank,entries},{forPublication:true,enabledLanguages:Object.keys(bank.languageVariants),availableInputModes:['alphabet','hanzi-tiles','pinyin','kana','hangul'],availableMediaIds:media});
if(!publication.valid)throw Error(publication.issues.slice(0,20).map(i=>`${i.entryId}: ${i.message}`).join('\n'));
const supported={sv:'ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖÉ',en:'ABCDEFGHIJKLMNOPQRSTUVWXYZ',sr:'АБВГДЂЕЖЗИЈКЛЉМНЊОПРСТЋУФХЦЧЏШ'};
for(const e of entries)if(supported[e.language]){const alphabet=supported[e.inputAlphabetId];if(!alphabet||e.acceptedAnswers.some(a=>[...a].some(c=>!alphabet.includes(c)&&c!==' '&&c!=='-')))throw Error(`Unsupported input in existing alphabet game: ${e.entryId}`);}
const ids=new Set(entries.flatMap(e=>e.categoryIds));
const published={schemaVersion:1,clueSets:bank.clueSets,languageVariants:bank.languageVariants,categories:bank.categories.filter(c=>ids.has(c.id)),entries};
// Build the Icelandic ordinary game bank for both game routes.
const pilot = buildIcelandicOrdinaryPilot(published);
fs.writeFileSync(path.join(root,'src/content/icelandic-ordinary-pilot.json'),JSON.stringify(pilot)+'\n');
fs.writeFileSync(path.join(root,'src/content/published.json'),JSON.stringify(published)+'\n');
fs.writeFileSync(path.join(root,'src/content/category-index.json'),JSON.stringify(published.categories)+'\n');
console.log(`Content: ${entries.length} published, ${bank.entries.length-entries.length} drafts/review`);





require('./build-progress.cjs').writeProgress(root, published, pilot);

