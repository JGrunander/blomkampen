const fs=require('node:fs');
const assert=require('node:assert/strict');
const {readBank,loadTS}=require('./content-tools.cjs');
const reviewPath='src/content/reviews/finnish-continuation-2026-11-06.json';
const instructionPath='content/source/practice-instructions.json';
const parse=(path,n)=>fs.readFileSync(path,'utf8').trim().split('\n').map(line=>{const cells=line.split('|');assert.equal(cells.length,n);assert.ok(cells.every(Boolean));return cells;});
const rules=new Map(parse('content/source/finnish-practice-clues-01-rules.tsv',3).map(([rule,hint,vagueHint])=>[rule,{hint,vagueHint}]));
const rows=parse('content/source/finnish-practice-clues-01-review.tsv',3).map(([entryId,answer,rule])=>({entryId,answer,rule}));
assert.equal(rules.size,27);assert.equal(rows.length,87);assert.equal(new Set(rows.map(row=>row.entryId)).size,rows.length);
const tail=text=>{const index=text.indexOf('\n');assert.ok(index>0);const value=text.slice(index+1);assert.ok(value.includes('___'));return value;};
const rawBank=readBank();const rawEntries=new Map(rawBank.entries.map(entry=>[entry.entryId,entry]));
const pairFor=(entry,rule)=>({hint:rules.get(rule).hint+'\n'+tail(entry.hint),vagueHint:rules.get(rule).vagueHint+'\n'+tail(entry.vagueHint)});
if(process.argv[2]==='apply'){
 const review=JSON.parse(fs.readFileSync(reviewPath,'utf8'));
 const instructions=JSON.parse(fs.readFileSync(instructionPath,'utf8'));
 assert.ok(!instructions.languages.includes('fi'));instructions.languages.push('fi');
 for(const [rule,pair] of rules){assert.ok(instructions.rules[rule]);assert.equal(instructions.rules[rule].length,9);instructions.rules[rule].push(pair.hint);}
 for(const row of rows){
  const entry=rawEntries.get(row.entryId);assert.ok(entry);assert.equal(entry.acceptedAnswers[0],row.answer);
  assert.equal(instructions.exercises[row.entryId.slice('practice.'.length)][0],row.rule);
  const previous=review.patches[row.entryId];if(previous)assert.equal(previous.expectedAnswer,row.answer);
  const translations={...entry.hintTranslations,...previous?.changes?.hintTranslations};assert.ok(!translations.fi);
  review.patches[row.entryId]={expectedAnswer:row.answer,changes:{...previous?.changes,hintTranslations:{...translations,fi:pairFor(entry,row.rule)}}};
 }
 fs.writeFileSync(reviewPath,JSON.stringify(review,null,2)+'\n');fs.writeFileSync(instructionPath,JSON.stringify(instructions,null,2)+'\n');
 console.log('Added Finnish direct and indirect clues to '+rows.length+' grammar exercises');
}else{
 const bank=JSON.parse(fs.readFileSync('src/content/published.json','utf8'));const entries=new Map(bank.entries.map(entry=>[entry.entryId,entry]));
 const instructions=JSON.parse(fs.readFileSync(instructionPath,'utf8'));const fiIndex=instructions.languages.indexOf('fi');assert.equal(fiIndex,9);
 for(const [rule,pair] of rules)assert.equal(instructions.rules[rule][fiIndex],pair.hint);
 const {exerciseHint}=loadTS('src/content/exercises.ts');const languages=Object.keys(bank.languageVariants);
 for(const row of rows){const entry=entries.get(row.entryId);assert.ok(entry);assert.deepEqual(exerciseHint(bank,entry,'fi'),pairFor(rawEntries.get(row.entryId),row.rule));for(const language of languages){const pair=exerciseHint(bank,entry,language);assert.ok(pair?.hint);assert.ok(pair?.vagueHint);assert.notEqual(pair.hint,pair.vagueHint);}}
 const result={addedFinnishPairs:rows.length,reviewedGrammarRules:rules.size,actualFinnishLookups:rows.length,allLanguageLookups:rows.length*languages.length,complete:false,review:'AI editorial review; no external native-speaker certification'};
 fs.writeFileSync('docs/content-review/finnish-practice-clues-01-2026-11-06.json',JSON.stringify(result,null,2)+'\n');console.log(result);
}
