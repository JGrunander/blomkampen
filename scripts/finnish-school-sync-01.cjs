const fs=require('node:fs');
const assert=require('node:assert/strict');
const reviewPath='src/content/reviews/finnish-continuation-2026-11-06.json';
const note='Finnish school vocabulary reviewed as a language-specific equivalent, with separate direct and indirect clues and an individual level decision. AI editorial review, not independent native-speaker certification.';
const rows=[
 ['wax-crayons','shared.school.wax-crayons.sv','VAHALIIDUT',['legacy-536b6f6c61'],'hard','Värillisestä vahasta tehtyjä piirustuspuikkoja.','Pienelläkin katkenneella palalla voi värittää piirroksen koko taivaan.'],
 ['mathematics','shared.school.mathematics.sv','MATEMATIIKKA',['legacy-536b6f6c61'],'hard','Oppiaine, jossa käsitellään lukuja, laskemista ja muotoja.','Plus-, miinus- ja kertolaskut kuuluvat tähän oppiaineeseen.'],
 ['number','shared.school.number.sv','LUKU',['legacy-536b6f6c61'],'easy','Luku tai arvo, joka kertoo esimerkiksi, kuinka monta jotakin on.','Kun yksi vieras tulee lisää, pöytään tarvittavien lautasten määrä muuttuu.'],
 ['short-test','shared.school.short-test.sv','PISTOKOE',['legacy-536b6f6c61'],'hard','Lyhyt koe, jossa on vain muutama kysymys.','Se on ohi muutamassa minuutissa, ja sitten oppitunti jatkuu.'],
 ['written-test','shared.school.written-test.sv','KIRJALLINEN KOE',['legacy-536b6f6c61'],'hard','Koe, jossa vastaukset kirjoitetaan.','Luokassa on hiljaista, kun kynät liikkuvat ja opettaja odottaa vastauspapereita.'],
 ['high-school','shared.expression.high-school','LUKIO',['legacy-536b6f6c61','french-expressions'],'hard','Kouluaste, jolla nuoret opiskelevat peruskoulun loppuvuosina tai niiden jälkeen.','Täällä opiskelevat yleensä teini-ikäiset.']
];
const entries=rows.map(([suffix,conceptId,answer,categoryIds,difficulty,hint,vagueHint])=>({entryId:'vocabulary.fi.20261105.school.'+suffix,conceptId,language:'fi',categoryIds,displayWord:answer,acceptedAnswers:[answer],hint,vagueHint,difficulty,exerciseType:'vocabulary',inputAlphabetId:'fi',partOfSpeech:'noun',partOfSpeechReviewed:true,learningGoals:[],reviewStatus:'published',reviewNote:note}));
if(process.argv[2]==='apply'){
 const review=JSON.parse(fs.readFileSync(reviewPath,'utf8'));
 const ids=new Set(review.entries.map(entry=>entry.entryId));
 const concepts=new Set(review.entries.filter(entry=>entry.language==='fi').map(entry=>entry.conceptId));
 for(const entry of entries){assert.ok(!ids.has(entry.entryId));assert.ok(!concepts.has(entry.conceptId));review.entries.push(entry);}
 fs.writeFileSync(reviewPath,JSON.stringify(review,null,2)+'\n');console.log('Added '+entries.length+' Finnish school equivalents');
}else{
 const bank=JSON.parse(fs.readFileSync('src/content/published.json','utf8'));
 const byId=new Map(bank.entries.map(entry=>[entry.entryId,entry]));const languages=Object.keys(bank.languageVariants);
 const {exerciseHint}=require('./content-tools.cjs').loadTS('src/content/exercises.ts');
 for(const expected of entries){const entry=byId.get(expected.entryId);assert.ok(entry);assert.equal(entry.acceptedAnswers[0],expected.acceptedAnswers[0]);const peers=bank.entries.filter(candidate=>candidate.conceptId===entry.conceptId);assert.equal(peers.length,languages.length);assert.equal(new Set(peers.map(peer=>peer.language)).size,languages.length);for(const language of languages){const pair=exerciseHint(bank,entry,language);assert.ok(pair?.hint);assert.ok(pair?.vagueHint);assert.notEqual(pair.hint,pair.vagueHint);}}
 const result={addedFinnishSchoolEntries:entries.length,concepts:entries.map(entry=>entry.conceptId),answers:entries.map(entry=>entry.acceptedAnswers[0]),clueLanguages:languages.length,actualLookups:entries.length*languages.length,complete:false,review:'AI editorial review; no external native-speaker certification'};
 fs.writeFileSync('docs/content-review/finnish-school-sync-01-2026-11-05.json',JSON.stringify(result,null,2)+'\n');console.log(result);
}
