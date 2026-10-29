const assert=require('node:assert/strict');
const {applyCorrections,readCorrections}=require('./review-existing-content.cjs');
const {auditBank}=require('./audit-existing-content.cjs');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const published=JSON.parse(fs.readFileSync(path.join(root,'src/content/published.json'),'utf8'));
const corrections=readCorrections(root);
const before=structuredClone(published),after=structuredClone(published);
applyCorrections(after,corrections);
assert.equal(applyCorrections(after,corrections),0,'Editorial corrections must be idempotent');
assert.equal(after.entries.length,before.entries.length,'Do not add or remove vocabulary');
assert.deepEqual(after.categories,before.categories,'Do not create categories');
const allowed=new Map(corrections.map(c=>[c.entryId,c]));
for(let i=0;i<after.entries.length;i++){
 const a=after.entries[i],b=before.entries[i],c=allowed.get(a.entryId);
 assert.equal(a.entryId,b.entryId);assert.equal(a.conceptId,b.conceptId);assert.equal(a.inputMode,b.inputMode);
 assert.deepEqual(a.answerUnits,c?.answerUnits??b.answerUnits);assert.equal(a.reading,c?.reading??b.reading);
 if(!c?.acceptedAnswers)assert.deepEqual(a.acceptedAnswers,b.acceptedAnswers);
 if(!c?.difficulty)assert.equal(a.difficulty,b.difficulty);
 if(!c?.categoryIds)assert.deepEqual(a.categoryIds,b.categoryIds);
 assert.equal(a.grammaticalGender,c?.grammaticalGender??b.grammaticalGender);
 if(['zh-Hans','ja','ko'].includes(a.language))for(const field of ['hint','vagueHint'])if(a[field])assert.ok(!a[field].includes(a.acceptedAnswers[0]),a.entryId+' leaks CJK answer in '+field);
}
const source={entryId:'source',conceptId:'meaning',language:'en',displayWord:'TEST',hint:'old',vagueHint:'old',reviewStatus:'published'};
const peer={entryId:'peer',conceptId:'meaning',language:'sv',displayWord:'PROV',reviewStatus:'published',hintTranslations:{en:{hint:'old',vagueHint:'old'}}};
const independent={entryId:'independent',conceptId:'meaning',language:'sv',displayWord:'PROVADE',exerciseKey:'past',hintTranslations:{en:{hint:'keep'}}};
const fixture={entries:[source,peer,independent],categories:[],languageVariants:{en:{},sv:{}}};
applyCorrections(fixture,[{entryId:'source',conceptId:'meaning',displayWord:'TEST',hint:'new',vagueHint:'indirect'}]);
assert.equal(peer.hintTranslations.en.hint,'new');assert.equal(independent.hintTranslations.en.hint,'keep');
assert.throws(()=>applyCorrections(fixture,[{entryId:'missing',conceptId:'meaning',displayWord:'TEST',hint:'bad'}]),/no longer matches/);
const decisionsPath=path.join(root,'content/source/existing-review-decisions.json');
const decisions=fs.existsSync(decisionsPath)?JSON.parse(fs.readFileSync(decisionsPath,'utf8')):{};
const audit=auditBank(after,corrections,decisions);
assert.equal(audit.summary.missingClueLookups,0,'All existing clue-language pairs must remain reachable');
assert.equal(audit.summary.flags['identical-direct-indirect-clue']||0,0,'No identical clue pairs');
assert.equal(audit.summary.flags['possible-answer-leak:hint']||0,0,'No whole-word answer leakage in direct vocabulary clues');
assert.equal(audit.summary.flags['possible-answer-leak:vagueHint']||0,0,'No whole-word answer leakage in indirect vocabulary clues');
if(decisions.reviewedEntrySignatures){
 assert.equal(audit.summary.fullySemanticallyReviewed,Object.keys(decisions.reviewedEntrySignatures).length,'Reviewed entry signatures must match');
 const changed=structuredClone(after);const reviewedId=Object.keys(decisions.reviewedEntrySignatures)[0];
 changed.entries.find(e=>e.entryId===reviewedId).hint+=' Changed';
 assert.equal(auditBank(changed,corrections,decisions).ledger.find(e=>e.entryId===reviewedId).semanticReview,'partially-reviewed','Changed content must lose its reviewed status');
 assert.equal(audit.summary.unresolvedLevelConflicts,0,'Every remaining identical-answer level difference needs an explicit meaning/exercise review');
}
// Korean spelling fixes cannot leave stale pronunciation or unplayable units.
const korean={entryId:'ko-fix',conceptId:'squirrel',displayWord:'다람쥐',language:'ko',inputAlphabetId:'ko',reading:'다람쥐',answerUnits:['다','람','쥐'],acceptedAnswers:['다람쥐'],reviewStatus:'published'};
const reviewed={entryId:'ko-fix',conceptId:'squirrel',displayWord:'다람쥐',replacementDisplayWord:'청설모',acceptedAnswers:['청설모'],reading:'청설모',answerUnits:['청','설','모'],inputReviewNote:'Dictionary meaning and three complete Hangul syllables reviewed.'};
for(const bad of [{...reviewed,reading:'다람쥐'},{...reviewed,answerUnits:['청','설']},{...reviewed,inputReviewNote:''}])assert.throws(()=>applyCorrections({entries:[structuredClone(korean)],categories:[]},[bad]),/reading\/unit review/);
const fixed={entries:[structuredClone(korean)],categories:[]};applyCorrections(fixed,[reviewed]);assert.equal(fixed.entries[0].reading,'청설모');assert.deepEqual(fixed.entries[0].answerUnits,['청','설','모']);assert.equal(applyCorrections(fixed,[reviewed]),0);
// A renamed French noun must not retain the old noun's gender.
const bun={entryId:'fr-bun',conceptId:'bun',displayWord:'brioche',language:'fr',acceptedAnswers:['BRIOCHE'],grammaticalGender:'feminine',reviewStatus:'published'};
const bunCorrection={entryId:'fr-bun',conceptId:'bun',displayWord:'brioche',replacementDisplayWord:'petit pain sucré',acceptedAnswers:['PETIT PAIN SUCRÉ'],grammaticalGender:'masculine'};
const bunBank={entries:[structuredClone(bun)],categories:[]};
assert.throws(()=>applyCorrections(bunBank,[{...bunCorrection,grammaticalGender:'invalid'}]),/grammatical gender/);
assert.deepEqual(bunBank.entries[0],bun,'Invalid metadata must leave the entry untouched');
applyCorrections(bunBank,[bunCorrection]);assert.equal(bunBank.entries[0].grammaticalGender,'masculine');assert.equal(bunBank.entries[0].displayWord,'petit pain sucré');assert.equal(applyCorrections(bunBank,[bunCorrection]),0);
console.log('PASS: '+after.entries.length+' published entries; '+corrections.length+' editorial targets; identity, idempotency, translations, input, grammatical gender and clue-access checks.');
// Reviewed Korean phrases retain explicit separators as input units.
const phrase={...reviewed,replacementDisplayWord:'남자 조카',acceptedAnswers:['남자 조카'],reading:'남자 조카',answerUnits:['남','자',' ','조','카']};
const phraseBank={entries:[structuredClone(korean)],categories:[]};applyCorrections(phraseBank,[phrase]);assert.equal(phraseBank.entries[0].answerUnits.join(''),'남자 조카');assert.equal(applyCorrections(phraseBank,[phrase]),0);
for(const answer of [' 남자 조카','남자  조카','남자 조카 ','남자A조카']){const invalid={...phrase,replacementDisplayWord:answer,acceptedAnswers:[answer],reading:answer,answerUnits:Array.from(answer)};assert.throws(()=>applyCorrections({entries:[structuredClone(korean)],categories:[]},[invalid]),/reading\/unit review/);}
// Hanzi deletion must preserve ordered character/reading pairs, not just length.
const canoe={entryId:'zh-kayak',conceptId:'kayaking',displayWord:'皮划艇',language:'zh-Hans',inputAlphabetId:'zh-Hans',inputMode:'hanzi-tiles',pronunciationSystem:'pinyin',reading:'pí huá tǐng',answerUnits:['皮','划','艇'],acceptedAnswers:['皮划艇'],reviewStatus:'published'};
const kayak={entryId:'zh-kayak',conceptId:'kayaking',displayWord:'皮划艇',replacementDisplayWord:'皮艇',acceptedAnswers:['皮艇'],reading:'pí tǐng',answerUnits:['皮','艇'],inputReviewNote:'Retain the existing characters and their readings; remove the middle character.'};
for(const bad of [{...kayak,reading:'pí huá'},{...kayak,reading:'pí  tǐng'},{...kayak,answerUnits:['皮','划']},{...kayak,inputReviewNote:''},{...kayak,replacementDisplayWord:'小艇',acceptedAnswers:['小艇'],answerUnits:['小','艇'],reading:'xiǎo tǐng'},{...kayak,replacementDisplayWord:'艇皮',acceptedAnswers:['艇皮'],answerUnits:['艇','皮'],reading:'tǐng pí'}]){
 const bank={entries:[structuredClone(canoe)],categories:[]};
 assert.throws(()=>applyCorrections(bank,[bad]),/reading\/unit review/);
 assert.deepEqual(bank.entries[0],canoe,'Rejected reading changes must be atomic');
}
const kayakBank={entries:[structuredClone(canoe)],categories:[]};applyCorrections(kayakBank,[kayak]);assert.equal(kayakBank.entries[0].displayWord,'皮艇');assert.equal(kayakBank.entries[0].reading,'pí tǐng');assert.deepEqual(kayakBank.entries[0].answerUnits,['皮','艇']);assert.equal(applyCorrections(kayakBank,[kayak]),0);
console.log('PASS: Hanzi deletion preserves ordered readings and units; new characters, reordered characters and stale readings rejected.');
// Alternative full answers may remove the old conjunction without turning
// that conjunction into part of the spelling puzzle. The primary still needs
// exact retained character/reading units; secondary answers introduce none.
const parent={entryId:'zh-parent',conceptId:'parent',language:'zh-Hans',inputAlphabetId:'zh-Hans',inputMode:'hanzi-tiles',pronunciationSystem:'pinyin',displayWord:'父亲或母亲',acceptedAnswers:['父亲或母亲'],answerUnits:['父','亲','或','母','亲'],reading:'fù qīn huò mǔ qīn',reviewStatus:'published'};
const parentFix={entryId:'zh-parent',conceptId:'parent',displayWord:'父亲或母亲',replacementDisplayWord:'父亲',acceptedAnswers:['父亲','母亲'],answerUnits:['父','亲'],reading:'fù qīn',inputReviewNote:'Two complete terms retained from the original characters; primary reading aligned.'};
const parents={entries:[structuredClone(parent)],categories:[]};applyCorrections(parents,[parentFix]);assert.deepEqual(parents.entries[0].acceptedAnswers,['父亲','母亲']);assert.equal(applyCorrections(parents,[parentFix]),0);
for(const bad of [{...parentFix,acceptedAnswers:['父亲','爸爸']},{...parentFix,acceptedAnswers:['父亲','亲母']},{...parentFix,reading:'mǔ qīn'},{...parentFix,answerUnits:['父','或']}]){
const test={entries:[structuredClone(parent)],categories:[]};assert.throws(()=>applyCorrections(test,[bad]),/reading\/unit review/);assert.deepEqual(test.entries[0],parent);
}
console.log('PASS: complete alternative answers retained without new/reordered input units; primary reading and atomic rejection protected.');
// Reviewed replacements may have an explicit intermediate state. Rebuilding
// from the original or from either already published state must agree.
const koParent={entryId:'ko-parent',conceptId:'parent',language:'ko',inputAlphabetId:'ko',inputMode:'hangul',displayWord:'부모',acceptedAnswers:['부모'],answerUnits:['부','모'],reading:'부모',reviewStatus:'published'};
const koParentFix={entryId:'ko-parent',conceptId:'parent',displayWord:'부모',previousDisplayWords:['아버지 또는 어머니'],replacementDisplayWord:'아버지',acceptedAnswers:['아버지','어머니'],answerUnits:['아','버','지'],reading:'아버지',inputReviewNote:'Original and intermediate parent wording explicitly reviewed; primary reading and both complete Hangul answers assessed.'};
for(const displayWord of ['부모','아버지 또는 어머니','아버지']){
 const original={...structuredClone(koParent),displayWord,acceptedAnswers:[displayWord],answerUnits:Array.from(displayWord),reading:displayWord};
 const test={entries:[original],categories:[]};applyCorrections(test,[koParentFix]);assert.deepEqual(test.entries[0].acceptedAnswers,['아버지','어머니']);assert.equal(test.entries[0].reading,'아버지');assert.equal(applyCorrections(test,[koParentFix]),0);
}
for(const bad of [{...koParentFix,previousDisplayWords:'text'},{...koParentFix,previousDisplayWords:[]},{...koParentFix,previousDisplayWords:['아버지 또는 A']},{...koParentFix,acceptedAnswers:['아버지','할머니']}]){
 const test={entries:[structuredClone(koParent)],categories:[]};assert.throws(()=>applyCorrections(test,[bad]),/replacement history|reading\/unit review/);assert.deepEqual(test.entries[0],koParent);
}
console.log('PASS: explicit original/intermediate/final rename states rebuild identically; malformed history and unreviewed alternatives are rejected atomically.');

