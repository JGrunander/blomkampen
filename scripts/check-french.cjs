const assert=require('node:assert/strict');
const {assertValid}=require('./content-tools.cjs');
const examProfiles=require('../src/content/examProfiles.json');
const moduleTS = require('./load-content-module.cjs');
const bank=moduleTS('src/content/runtime.ts').publishedCatalog;assertValid({...bank,packageId:require('../src/content/catalog/meta.json').packageId});
const {equivalentEntry,exerciseHint}=moduleTS('src/content/exercises.ts');
const {practiceText}=moduleTS('src/content/practiceLocale.ts');
assert.equal(practiceText('fr','Rätt!'),'Correct !');
assert.equal(practiceText('fr','Ditt svar'),'Ta réponse');
const {reconcileDraft}=moduleTS('src/content/draftReconciliation.ts');
const oldCategory=JSON.parse(JSON.stringify(bank.categories[0]));delete oldCategory.labels.fr;oldCategory.labels.sv='Lokalt namn';
const reconciled=reconcileDraft({...bank,categories:[oldCategory]},bank,new Set(['category:'+oldCategory.id]));
assert.equal(reconciled.categories[0].labels.fr,bank.categories[0].labels.fr);assert.equal(reconciled.categories[0].labels.sv,'Lokalt namn');
const {answerMatches}=moduleTS('src/content/answers.ts');
const {alphabetFor,guessLetters}=moduleTS('src/utils/gameLanguageRules.ts');
const {isWordSeparator,isWordSolved}=moduleTS('src/utils/letterInput.ts');
const {publishedWords}=moduleTS('src/content/runtime.ts');
const {wordMatchesFilter}=moduleTS('src/utils/wordSelection.ts');
const {languageOptions}=moduleTS('src/content/languages.ts');
const {translations,gameTitles}=moduleTS('src/content/gameLocale.ts');
const {encodeWordlist,decodeWordlist,toWordData}=moduleTS('src/utils/teacherWordlists.ts');
const french=bank.entries.filter(e=>e.language==='fr'&&e.reviewStatus==='published');
assert.ok(french.length>=720);
const vocabulary=french.filter(e=>e.exerciseType==='vocabulary');assert.ok(vocabulary.length>=673);
assert.equal(french.filter(e=>e.exerciseType==='grammar-completion'&&e.entryId.startsWith('practice.fr.')).length,47);
assert.equal(languageOptions.find(l=>l.code==='fr').countryCode,'FR');assert.ok(gameTitles.fr);
const alphabet=alphabetFor('fr');
for(const c of 'ÀÂÇÉÈÊËÎÏÔŒÙÛÜŸ')assert.ok(alphabet.includes(c),c);
for(const e of french){
 assert.ok(answerMatches(e,e.acceptedAnswers[0].toLowerCase(),bank.languageVariants.fr));
 for(const c of e.acceptedAnswers[0])assert.ok(isWordSeparator(c)||alphabetFor(e.inputAlphabetId).includes(c),e.entryId+' '+c);
 for(const lang of (e.exerciseType==='nursery-lyric'||e.categoryIds.some(id=>examProfiles[id]?.language===e.language)?[e.language]:e.entryId.startsWith('extension.')?['sv','en','fr']:Object.keys(bank.languageVariants))){
  const hint=exerciseHint(bank,e,lang);assert.ok(hint?.hint,e.entryId+' '+lang);
  if(e.exerciseType==='vocabulary'){
   assert.ok(hint.vagueHint);assert.notEqual(hint.vagueHint,hint.hint);
   if(e.hintTranslations?.[lang]){
    assert.equal(hint.hint,e.hintTranslations[lang].hint);
    assert.equal(hint.vagueHint,e.hintTranslations[lang].vagueHint);
   }else if(!e.entryId.startsWith('extension.')){const peer=equivalentEntry(bank,e,lang);assert.ok(peer);
   assert.equal(exerciseHint(bank,peer,'fr').hint,peer.language !== 'fr' && peer.hintTranslations?.fr ? peer.hintTranslations.fr.hint : e.hint);}
  }else if(e.exerciseType==='grammar-completion'&&lang!=='fr')assert.equal(equivalentEntry(bank,e,lang),null);
 }
}
const get=(id)=>french.find(e=>e.entryId===id);
assert.ok(answerMatches(get('subject.body.heart.fr'),'cœur',bank.languageVariants.fr));
assert.ok(!answerMatches(get('subject.body.heart.fr'),'coeur',bank.languageVariants.fr));
assert.ok(answerMatches(get('core.elephant.fr'),'e\u0301le\u0301phant',bank.languageVariants.fr));
assert.ok(!answerMatches(get('core.elephant.fr'),'elephant',bank.languageVariants.fr));
assert.ok(answerMatches(get('practice.fr.elision'),"l'",bank.languageVariants.fr));
assert.ok(answerMatches(get('practice.fr.elision'),'l’',bank.languageVariants.fr));
assert.ok(!answerMatches(get('practice.fr.elision'),'l',bank.languageVariants.fr));
assert.ok(!answerMatches(get('practice.fr.past-participle'),'mange',bank.languageVariants.fr));
assert.ok(answerMatches(get('practice.fr.past-participle'),'mangé',bank.languageVariants.fr));
assert.deepEqual(Array.from(guessLetters('E','fr')),['E']);
assert.ok(!isWordSolved('ÉTÉ',new Set(['E','T'])));assert.ok(isWordSolved('ÉTÉ',new Set(['É','T'])));
assert.ok(isWordSolved("L'ŒIL",new Set(['L','Œ','I'])));assert.ok(isWordSolved('L’ŒIL',new Set(['L','Œ','I'])));
for(const id of ['shared.feeling.hungry.fr','shared.feeling.thirsty.fr']){
 const w=publishedWords('fr').find(e=>e.entryId===id);assert.ok(wordMatchesFilter(w,{type:'wordclass',wordClass:'verb'}));assert.ok(!wordMatchesFilter(w,{type:'wordclass',wordClass:'adjektiv'}));
}
for(const row of Object.values(translations))assert.ok(row.fr?.trim());
const list={id:'test',name:'Français',lang:'fr',game:'hangman',words:[{word:'cœur',hint:'Organe'}],createdAt:0};
const decoded=decodeWordlist(encodeWordlist(list));assert.equal(decoded.lang,'fr');assert.equal(toWordData(decoded)[0].word,'CŒUR');assert.equal(toWordData(decoded)[0].inputAlphabetId,'fr');
console.log(`French: ${vocabulary.length} vocabulary entries, 47 native grammar exercises and shared Swedish sign support; accents, independent hints, filters and teacher QR round-trip passed.`);


