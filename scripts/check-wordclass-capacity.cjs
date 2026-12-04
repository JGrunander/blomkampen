// Checks the actual published-word adapter and menu filter, not just catalog tags.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),cache=new Map();
function load(file){
 file=path.resolve(file);if(!path.extname(file))file+='.ts';
 if(cache.has(file))return cache.get(file);
 if(file.endsWith('.json'))return JSON.parse(fs.readFileSync(file,'utf8'));
 const exports={};cache.set(file,exports);
 const result=ts.transpileModule(fs.readFileSync(file,'utf8'),{reportDiagnostics:true,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}});
 assert.equal(result.diagnostics?.length??0,0,file);
 const requireLocal=name=>load(name.startsWith('@/')?path.join(root,'src',name.slice(2)):path.resolve(path.dirname(file),name));
 vm.runInNewContext(result.outputText,{exports,require:requireLocal,Intl},{timeout:10000,filename:file});return exports;
}
const {publishedCatalog:bank,publishedWords}=load(path.join(root,'src/content/runtime.ts'));
const {wordMatchesFilter}=load(path.join(root,'src/utils/wordSelection.ts'));
const {exerciseHint}=load(path.join(root,'src/content/exercises.ts'));
const {buildCategoryMenu}=load(path.join(root,'src/content/categoryMenu.ts'));
const {grammarProfiles}=load(path.join(root,'src/content/grammarProfiles.ts'));
const languages=Object.keys(bank.languageVariants),open=['substantiv','adjektiv','verb','adverb'];
const closed={sv:['preposition'],en:['preposition','determiner'],sr:['preposition'],de:['preposition','determiner'],es:['preposition','determiner'],'zh-Hans':['classifier'],ja:['particle'],ko:['particle'],fr:['preposition','determiner']};
function capacity(words,language,wordClass){
 const es=words.filter(w=>wordMatchesFilter(w,{type:'wordclass',wordClass}));
 const unique=new Set(es.map(w=>w.word.normalize('NFC').toLocaleLowerCase(language)));
 const contexts=new Set(es.map(w=>w.word+'\0'+w.hint));
 const row={exercises:es.length,uniqueAnswers:unique.size,uniqueContexts:contexts.size,easy:es.filter(w=>w.difficulty==='easy').length,hard:es.filter(w=>w.difficulty==='hard').length};
 const actual=open.includes(wordClass)?unique.size:contexts.size;
 assert.ok(actual>0,`${language}.${wordClass}: no playable content`);
 row.target=100;row.shortfall=Math.max(0,100-actual);
 if(!process.argv.includes('--report-only'))assert.equal(row.shortfall,0,`${language}.${wordClass}: ${JSON.stringify(row)}`);
 return row;
}
const counts={};for(const l of languages){const words=publishedWords(l);counts[l]=Object.fromEntries([...open,...closed[l]].map(c=>[c,capacity(words,l,c)]));}
for(const l of languages){
 const menu=buildCategoryMenu(l).classes;
 for(const option of menu){assert.ok(grammarProfiles[l].classes.includes(option.filter.wordClass));assert.ok(publishedWords(l).some(w=>wordMatchesFilter(w,option.filter)));}
 for(const c of [...open,...closed[l]])assert.ok(menu.some(o=>o.filter.wordClass===c),l+' missing '+c);
}
for(const l of ['ja','ko'])assert.ok(!buildCategoryMenu(l).classes.some(o=>o.filter.wordClass==='preposition'));
assert.ok(!buildCategoryMenu('sr').classes.some(o=>o.filter.wordClass==='determiner'));
assert.equal(buildCategoryMenu('ja').classes.find(o=>o.filter.wordClass==='adjektiv').label,'イ形容詞・ナ形容詞');
// Prove the guard fails for a genuinely thin class.
assert.throws(()=>capacity(publishedWords('sv').filter(w=>w.partOfSpeech!=='adverb'),'sv','adverb'));
const added=bank.entries.filter(e=>e.entryId.startsWith('wordclass.20261101.'));
let lookups=0;for(const e of added){
 assert.ok(e.hint&&e.vagueHint&&e.hint!==e.vagueHint,e.entryId);
 for(const l of languages){const h=exerciseHint(bank,e,l);assert.ok(h?.hint&&h.vagueHint&&h.hint!==h.vagueHint,e.entryId+' '+l);assert.ok(h.hint.includes('___')&&h.vagueHint.includes('___'));lookups++;}
}
// The editor must import every catalog shard after content growth.
const meta=JSON.parse(fs.readFileSync(path.join(root,'src/content/catalog/meta.json'),'utf8'));
const editor=fs.readFileSync(path.join(root,'src/content/catalog.ts'),'utf8');for(const shard of meta.entryShards)assert.ok(editor.includes("'./catalog/"+shard+"'"),'Missing editor shard '+shard);
const report={publishedEntries:bank.entries.length,addedEntries:added.length,clueLanguageLookups:lookups,counts};
console.log(JSON.stringify(report,null,2));
// Expansion meanings are explicit, complete and independent of grammar identity.
const {validatePackage}=load(path.join(root,'src/content/validation.ts'));
const {editedEntry,mergePackage}=load(path.join(root,'src/content/workflow.ts'));
for(const e of added){
 assert.ok(e.supportClueKey&&e.exercisePrompt&&!e.clueTemplate,e.entryId);
 assert.ok(bank.clueSets[e.supportClueKey],e.entryId);
 for(const l of languages){
  const pair=exerciseHint(bank,e,l),meaning=bank.clueSets[e.supportClueKey][l];
  assert.ok(pair.hint.startsWith(meaning.hint)&&pair.vagueHint.startsWith(meaning.vagueHint));
  if(e.exercisePrompt!=='___'){
   assert.ok(pair.hint.endsWith('\n'+e.exercisePrompt));
   assert.ok(pair.vagueHint.endsWith('\n'+e.exercisePrompt));
  }
 }
 assert.equal(JSON.stringify(exerciseHint(bank,e,e.language)),JSON.stringify({hint:e.hint,vagueHint:e.vagueHint}));
}
const example=added.find(e=>e.language==='sv'&&e.partOfSpeech==='adverb');
const fixture={...bank,packageId:'review-fixture',status:'draft',entries:[example],clueSets:{[example.supportClueKey]:bank.clueSets[example.supportClueKey]}};
assert.ok(validatePackage(fixture).valid);
assert.equal(validatePackage({...fixture,clueSets:{}}).valid,false);
const missingPair=JSON.parse(JSON.stringify(fixture));delete missingPair.clueSets[example.supportClueKey].ko;
assert.equal(validatePackage(missingPair).valid,false);
const identicalPair=JSON.parse(JSON.stringify(fixture));identicalPair.clueSets[example.supportClueKey].en.vagueHint=identicalPair.clueSets[example.supportClueKey].en.hint;
assert.equal(validatePackage(identicalPair).valid,false);
assert.equal(exerciseHint({...bank,clueSets:{}},example,'en'),null);
const edited=editedEntry(example,{hint:'En ny redaktionell ledtråd.'},fixture);
assert.equal(edited.reviewStatus,'draft');assert.equal(edited.supportClueKey,undefined);
assert.equal(exerciseHint(fixture,edited,'sv').hint,'En ny redaktionell ledtråd.');
assert.deepEqual(exerciseHint(fixture,edited,'ko'),exerciseHint(fixture,example,'ko'));
const imported=mergePackage(fixture,{...fixture,entries:[],clueSets:{}});
assert.ok(imported.valid);assert.equal(JSON.stringify(imported.merged.clueSets),JSON.stringify(fixture.clueSets));
const conflicting=JSON.parse(JSON.stringify(fixture));conflicting.clueSets[example.supportClueKey].en.hint='Different meaning';
assert.equal(mergePackage(conflicting,fixture).valid,false);
// Homographs must retain separate reviewed meanings.
const hot=added.find(e=>e.language==='ja'&&e.supportClueKey==='adjective.hot');
const thick=added.find(e=>e.language==='ja'&&e.supportClueKey==='adjective.thick');
assert.equal(hot.acceptedAnswers[0],thick.acceptedAnswers[0]);
assert.notEqual(exerciseHint(bank,hot,'sv').hint,exerciseHint(bank,thick,'sv').hint);
const wear=added.find(e=>e.language==='ja'&&e.supportClueKey==='verb.dress');
const cut=added.find(e=>e.language==='ja'&&e.supportClueKey==='verb.cut');
assert.equal(wear.acceptedAnswers[0],cut.acceptedAnswers[0]);
assert.notEqual(exerciseHint(bank,wear,'en').hint,exerciseHint(bank,cut,'en').hint);
console.error('Shared clues, same-context levels, homographs, editor and negative import/validation checks passed.');

