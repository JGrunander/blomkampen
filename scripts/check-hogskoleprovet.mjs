import fs from 'node:fs';
import assert from 'node:assert/strict';
import {stripTypeScriptTypes} from 'node:module';
import {validatePackage} from '../src/content/validation.ts';
const root=new URL('../',import.meta.url);
const read=p=>fs.readFileSync(new URL(p,root),'utf8');
const meta=JSON.parse(read('src/content/catalog/meta.json'));
const entries=JSON.parse(read('src/content/catalog/entries-13.json'));
const id='hogskoleprovet-sv';
const examCategories=JSON.parse(read('src/content/examProfiles.json'));
const examCategory=id=>Object.hasOwn(examCategories,id)?examCategories[id]:undefined;
const examCategoryAllowed=(ids,l)=>ids.every(id=>!examCategory(id)||examCategory(id).language===l);
assert.equal(entries.length,299);
assert.equal(new Set(entries.map(e=>e.entryId)).size,entries.length);
assert.equal(new Set(entries.map(e=>e.acceptedAnswers[0])).size,entries.length);
const result=validatePackage({...meta,entries},{forPublication:true,enabledLanguages:['sv']});
assert.deepEqual(result.issues,[]);
for(const e of entries){
 assert.equal(e.language,'sv');assert.deepEqual(e.categoryIds,[id]);
 assert.ok(e.source.startsWith('https://'));
 assert.ok(e.hint!==e.vagueHint);
 for(const clue of [e.hint,e.vagueHint]){
  assert.match(clue,/^[A-ZÅÄÖ]/);assert.match(clue,/[.!?]$/);
  assert.ok(!clue.toLocaleUpperCase('sv-SE').includes(e.acceptedAnswers[0]),`Answer leak: ${e.displayWord}`);
 }
}
// Execute actual selection functions with their pure imports supplied explicitly.
// No alternative implementation of the filtering logic is tested.
function loadPure(file,deps,names){
 const code=stripTypeScriptTypes(read(file)).replace(/^import .*?;\s*$/gm,'').replace(/\bexport /g,'');
 return new Function(...Object.keys(deps),code+'\nreturn {'+names.join(',')+'};')(...Object.values(deps));
}
const helper=loadPure('src/utils/wordClassHelper.ts',{categoryIndex:meta.categories},['matchesFilter']);
const {wordMatchesFilter,eligibleWords}=loadPure('src/utils/wordSelection.ts',{categories:meta.categories,matchesFilter:helper.matchesFilter,examCategories},['wordMatchesFilter','eligibleWords']);
const words=entries.map(e=>({...e,word:e.acceptedAnswers[0],category:'Högskoleprovet'}));
for(const w of words){
 assert.equal(wordMatchesFilter(w,{type:'all'}),false);
 for(const wordClass of ['substantiv','verb','adjektiv','adverb'])assert.equal(wordMatchesFilter(w,{type:'wordclass',wordClass}),false);
 assert.equal(wordMatchesFilter(w,{type:'category',categoryKey:'id:'+id}),true);
 assert.equal(wordMatchesFilter(w,{type:'category',categoryKey:'Djur'}),false);
 assert.equal(wordMatchesFilter(w,{type:'multi',selections:[{type:'wordclass',wordClass:'substantiv'},{type:'category',categoryKey:'Djur'}]}),false);
}
for(const difficulty of ['easy','hard'])assert.ok(eligibleWords(words,difficulty,{type:'category',categoryKey:'id:'+id}).length>0);
assert.equal(wordMatchesFilter({word:'KATT',category:'Djur',difficulty:'easy',categoryIds:['ordinary'],partOfSpeech:'noun'}, {type:'all'}),true);
console.log(`Högskoleprovet: ${entries.length} Swedish entries, ${entries.length*2} clues; schema, uniqueness, orthography, answer leaks and actual filters passed.`);
const languages=Object.keys(meta.languageVariants);
const runtime=loadPure('src/content/runtime.ts',{data:{...meta,entries},geographyEntityForEntry:()=>undefined,formatCatalogHints:x=>x,examCategory,examCategoryAllowed},['publishedCatalog','publishedWords']);
const {buildCategoryMenu}=loadPure('src/content/categoryMenu.ts',{...runtime,examCategory,isLegacyLanguage:l=>['sv','en','sr'].includes(l),wordMatchesFilter,grammarProfiles:Object.fromEntries(languages.map(l=>[l,{classes:[]}]))},['buildCategoryMenu']);
for(const language of languages){
 const menu=Object.values(buildCategoryMenu(language)).flat();
 const option=menu.find(o=>o.id===id);
 assert.equal(!!option,language==='sv',`Menu isolation: ${language}`);
 if(option){assert.equal(option.label,'Högskoleprovet (Sverige)');assert.ok(buildCategoryMenu(language).gymnasium.some(o=>o.id===id));assert.deepEqual(option.filter,{type:'category',categoryKey:'id:'+id});assert.equal(runtime.publishedWords(language).filter(w=>wordMatchesFilter(w,option.filter)).length,299);}
 else assert.equal(runtime.publishedWords(language).length,0);
}
console.log('Actual runtime adapter and menu: Swedish-only category is visible and all 299 entries are reachable.');
const {auditBank}=await import('./audit-existing-content.cjs');
const audit=auditBank({...meta,entries});
assert.equal(audit.summary.clueLookups,299);
assert.equal(audit.summary.missingClueLookups,0);
assert.equal(audit.summary.unresolvedLevelConflicts,0);
const ordinary={...entries[0],entryId:'test.ordinary',categoryIds:['ordinary'],exerciseKey:undefined};
assert.equal(auditBank({...meta,categories:[...meta.categories,{id:'ordinary'}],entries:[ordinary]}).summary.missingClueLookups,8);
console.log('Audit: registered native exam vocabulary is exempt from translated-clue requirements; ordinary words still require all nine languages.');
