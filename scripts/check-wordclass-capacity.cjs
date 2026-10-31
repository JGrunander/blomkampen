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
 assert.ok((open.includes(wordClass)?unique.size:contexts.size)>=100,`${language}.${wordClass}: ${JSON.stringify(row)}`);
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
