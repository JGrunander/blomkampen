const fs=require('node:fs'),assert=require('node:assert/strict'),{loadTS}=require('./content-tools.cjs'),{exerciseHint}=loadTS('src/content/exercises.ts');
const s=require('../content/source/danish-01.json'),bank=JSON.parse(fs.readFileSync('src/content/published.json')),byId=new Map(bank.entries.map(e=>[e.entryId,e])),seenIds=new Set(),seenWords=new Set(),seenConcepts=new Set(),counts={easy:0,medium:0,hard:0};
assert.equal(s.language,'da');assert.equal(s.status,'native-reviewed-pending-runtime-and-cross-language-review');assert.ok(!bank.entries.some(e=>e.language==='da'&&!s.items.some(r=>r.entryId===e.entryId)),'Published Danish must have reviewed source rows');
let sourceLookups=0;const categories=new Set(),pending=[];
for(const r of s.items){
 assert.ok(!seenIds.has(r.entryId));seenIds.add(r.entryId);assert.ok(!seenWords.has(r.word),'Duplicate Danish answer '+r.word);seenWords.add(r.word);assert.ok(!seenConcepts.has(r.conceptId),'Needs explicit meaning/alias review '+r.conceptId);seenConcepts.add(r.conceptId);
 const e=byId.get(r.sourceEntryId);assert.ok(e);assert.equal(e.language,'en');assert.equal(e.exerciseType,'vocabulary');assert.equal(e.partOfSpeech,'noun');assert.deepEqual(e.acceptedAnswers,[r.expectedSourceAnswer]);assert.equal(e.conceptId,r.conceptId);assert.deepEqual(e.categoryIds,r.categoryIds);r.categoryIds.forEach(c=>categories.add(c));
 assert.equal(r.word,r.word.normalize('NFC').toUpperCase());assert.match(r.word,/^[A-ZÆØÅ -]+$/u);assert.ok(Object.hasOwn(counts,r.level));counts[r.level]++;assert.ok(r.levelReason.trim());assert.ok(['en','et','plural'].includes(r.nounGenderOrNumber));assert.equal(r.partOfSpeech,'noun');
 for(const text of [r.hint,r.vagueHint]){assert.equal(text,text.normalize('NFC'));assert.ok(/^[A-ZÆØÅ]/u.test(text));assert.ok(/[.!?]$/.test(text));assert.ok(text.trim());const words=text.toLocaleUpperCase('da-DK').match(/[A-ZÆØÅ]+/gu)||[];assert.ok(!words.includes(r.word),'Native answer leak '+r.word);}
 assert.notEqual(r.hint,r.vagueHint);
 assert.ok(['same-selected-meaning','narrower-ballpoint'].includes(r.semanticRelation));if(r.semanticRelation!=='same-selected-meaning'){assert.ok(r.integrationRequirement?.includes('before publication'));pending.push(r.entryId);}
 for(const language of Object.keys(bank.languageVariants).filter(l=>l!=='da')){const pair=exerciseHint(bank,e,language);assert.ok(pair?.hint&&pair?.vagueHint,r.sourceEntryId+' '+language);sourceLookups++;}
}
assert.equal(s.items.length,156);assert.deepEqual(counts,{easy:80,medium:69,hard:7});
const wordFor=id=>s.items.find(r=>r.sourceEntryId===id)?.word;
for(const[id,word]of [['legacy.en.0000','KAT'],['legacy.en.0144','TRÆ'],['legacy.en.0156','SKOV'],['legacy.en.0213','RYGSÆK'],['legacy.en.0215','KOMPAS'],['legacy.en.0267','NOTESBOG']])assert.equal(wordFor(id),word);
assert.equal(sourceLookups,1716);console.log(JSON.stringify({nativeReviewedEntries:s.items.length,nativeCluePairs:s.items.length,individualLevels:counts,categoryGroups:categories.size,existingSourceClueLookups:sourceLookups,nativeSourceCheckOnly:true,foreignClueReviewChecks:['danish-02','danish-03','danish-05','danish-06'],narrowerMeaningNeedsQualification:pending,publishedDanishEntries:bank.entries.filter(e=>e.language==='da').length,runtimeIntegration:'partial; danish-02, danish-03, danish-05 and danish-06 subsets are enabled',duplicateAnswers:0},null,2));
