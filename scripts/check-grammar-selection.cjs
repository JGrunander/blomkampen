const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript'),assert=require('node:assert/strict');
const {root,readReviewedBank,assertValid}=require('./content-tools.cjs');
const cache=new Map();
function load(file){
 if(cache.has(file))return cache.get(file);
 if(file.endsWith('.json'))return JSON.parse(fs.readFileSync(file,'utf8'));
 const exports={};cache.set(file,exports);
 const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
 vm.runInNewContext(code,{exports,Intl,require:(specifier)=>{
  let target=specifier.startsWith('@/')?path.join(root,'src',specifier.slice(2)):path.resolve(path.dirname(file),specifier);
  if(!path.extname(target))target+='.ts';return load(target);
 }},{timeout:5000});return exports;
}
const {wordMatchesFilter,eligibleWords}=load(path.join(root,'src/utils/wordSelection.ts'));
const {publishedWords}=load(path.join(root,'src/content/runtime.ts'));
const bank=readReviewedBank();assertValid(bank);
const {partOfSpeechLabel}=load(path.join(root,'src/content/grammar.ts'));
assert.equal(partOfSpeechLabel('particle','ja'),'助詞');
assert.equal(partOfSpeechLabel('classifier','zh-Hans'),'量词');
assert.equal(partOfSpeechLabel('letter','sv'),'Bokstav');
assert.equal(partOfSpeechLabel(undefined,'sv'),undefined);
assert.equal(partOfSpeechLabel('other','sv'),undefined);
assert.ok(bank.entries.filter(e=>e.reviewStatus==='published').every(e=>e.partOfSpeech),'No published word silently inherits its class from its topic');
const word=(lang,id)=>publishedWords(lang).find(w=>w.entryId===id);
const matches=(w,key)=>wordMatchesFilter(w,{type:'wordclass',wordClass:key});
for(const lang of ['sv','en','sr']){
 const w=word(lang,`legacy.${lang}.0366`);assert.ok(matches(w,'verb'));assert.ok(matches(w,'tempus'));assert.ok(!matches(w,'substantiv'));
}
for(const lang of ['sv','en','sr','de','es'])assert.ok(matches(word(lang,`practice.${lang}.present`),'tempus'));
const adjective=word('en','legacy.en.0628');assert.ok(matches(adjective,'adjektiv'));assert.ok(matches(adjective,'hyphenated compound'));assert.ok(matches(adjective,'särskrivning'));assert.ok(!matches(adjective,'substantiv'));
const adverb=word('en','legacy.en.0641');assert.ok(!matches(adverb,'substantiv'));assert.ok(matches(adverb,'closed compound'));
const compound=word('sv','legacy.sv.0586');assert.ok(matches(compound,'substantiv'));assert.ok(matches(compound,'särskrivning'));
const sign=word('sv','legacy.sv.0620');assert.ok(!matches(sign,'verb'));assert.ok(wordMatchesFilter(sign,{type:'category',categoryKey:'id:legacy-5465636b656e737072c3a56b2056616e6c696761'}));
const unknown={word:'TEST',hint:'test',category:'🏠 Hemma',difficulty:'easy',entryId:'new-unreviewed'};
assert.ok(!matches(unknown,'substantiv'));
assert.equal(eligibleWords([unknown],'easy',{type:'category',categoryKey:'id:missing'}).length,0);
assert.ok(wordMatchesFilter(adjective,{type:'multi',selections:[{type:'wordclass',wordClass:'verb'},{type:'wordclass',wordClass:'adjektiv'}]}));
console.log('Actual runtime selector passed: lexical classes, tense/compound goals, special-category exclusion, multi-filter and no fallback.');

