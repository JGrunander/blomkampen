import fs from 'node:fs';
import assert from 'node:assert/strict';
import {stripTypeScriptTypes} from 'node:module';
import {createRequire} from 'node:module';
import {validatePackage} from '../src/content/validation.ts';
const require=createRequire(import.meta.url),root=new URL('../',import.meta.url);
const read=p=>fs.readFileSync(new URL(p,root),'utf8');
const bundle=JSON.parse(read('content/source/exam-vocabulary-2026-11-02.json'));
const entries=bundle.entries,proofs=bundle.manifest.entries,sources=bundle.manifest.sources;
const profiles=JSON.parse(read('src/content/examProfiles.json'));
const bank=JSON.parse(read('src/content/published.json'));
const meta=JSON.parse(read('src/content/catalog/meta.json'));
const languages=Object.keys(profiles).map(id=>profiles[id].language);
assert.equal(entries.length,bundle.manifest.expectedEntriesPerLanguage*8);
assert.equal(new Set(entries.map(e=>e.entryId)).size,entries.length);
assert.equal(new Set(entries.map(e=>e.language+'|'+e.acceptedAnswers[0])).size,entries.length);
const validation=validatePackage({...bank,packageId:meta.packageId,entries},{forPublication:true,enabledLanguages:languages,availableInputModes:['alphabet','kana','hangul','hanzi-tiles']});
assert.deepEqual(validation.issues,[]);
for(const language of languages.filter(l=>l!=='sv'))assert.equal(entries.filter(e=>e.language===language).length,bundle.manifest.expectedEntriesPerLanguage);
for(const e of entries){
 assert.equal(profiles[e.categoryIds[0]].language,e.language);
 assert.equal(e.exerciseKey,e.categoryIds[0]);
 assert.equal(e.inputAlphabetId,e.language);
 assert.notEqual(e.hint,e.vagueHint);
 for(const clue of [e.hint,e.vagueHint]){
  assert.match(clue,/[.!?。！？]$/u);
  assert(!clue.toLocaleLowerCase().includes(e.acceptedAnswers[0].toLocaleLowerCase()),'Answer leak '+e.entryId);
  if(['ja','zh-Hans'].includes(e.language))assert(!clue.includes(e.displayWord),'Display-word leak '+e.entryId);
 }
 assert.deepEqual(bank.entries.find(t=>t.entryId===e.entryId)?.acceptedAnswers,e.acceptedAnswers);
 const proof=proofs.find(p=>p.entryId===e.entryId);
 assert(proof?.occurrences.length);
 for(const o of proof.occurrences){
  const source=sources[o.sourceId];assert(source);assert.equal(source.language,e.language);
  assert(proof.printedForms.includes(o.form));assert(o.page>0||o.locator);
  assert(['past-exam','past-exam-pool','official-practice','examiner-commentary'].includes(source.kind));
  if(o.page)assert(source.studentPages.includes(o.page),'Cannot count answer-key or teacher pages');
 }
 const actualYears=[...new Set(proof.occurrences.filter(o=>sources[o.sourceId].kind==='past-exam').map(o=>sources[o.sourceId].year))].sort();
 assert.deepEqual(proof.pastExamYears,actualYears);
 assert.equal(proof.repeatedAcrossPastExamYears,actualYears.length>1);
}
function loadPure(file,deps,names){
 const code=stripTypeScriptTypes(read(file)).replace(/^import .*?;\s*$/gm,'').replace(/\bexport /g,'');
 return new Function(...Object.keys(deps),code+'\nreturn {'+names.join(',')+'};')(...Object.values(deps));
}
const exam=loadPure('src/content/examCategories.ts',{profiles},['examCategories','examCategory','examCategoryAllowed']);
const helper=loadPure('src/utils/wordClassHelper.ts',{categoryIndex:bank.categories},['matchesFilter']);
const selection=loadPure('src/utils/wordSelection.ts',{...exam,categories:bank.categories,matchesFilter:helper.matchesFilter},['wordMatchesFilter','eligibleWords']);
const orthography=loadPure('src/content/hintOrthography.ts',{},['formatCatalogHints']);
const source=JSON.parse(read('content/source/popculture-image-questions-2026-10-31.json'));
const characterClues=loadPure('src/content/characterClues.ts',{source},['applyCharacterClues']);
const runtime=loadPure('src/content/runtime.ts',{...exam,...characterClues,data:bank,geographyEntityForEntry:()=>undefined,...orthography},['publishedCatalog','publishedWords']);
const menu=loadPure('src/content/categoryMenu.ts',{...exam,...runtime,...selection,isLegacyLanguage:l=>['sv','en','sr'].includes(l),grammarProfiles:Object.fromEntries(languages.map(l=>[l,{classes:[]}]))},['buildCategoryMenu','categoryGroup','categoryMenuText']);
const {exerciseHint}=loadPure('src/content/exercises.ts',{},['exerciseHint']);
const sharing=loadPure('src/utils/categorySharing.ts',{},['sharedSelection','selectionIds','categoryShareUrl']);
let gates=0;
for(const [id,profile] of Object.entries(profiles)){
 for(const language of languages){
  const words=runtime.publishedWords(language);
  const options=Object.values(menu.buildCategoryMenu(language)).flat();
  const option=options.find(o=>o.id===id);
  assert.equal(!!option,language===profile.language,'Menu isolation: '+id+' '+language);
  if(option){
   assert.equal(option.label,profile.label);
   assert.equal(menu.categoryGroup(id),'gymnasium');
   assert.deepEqual(option.filter,{type:'category',categoryKey:'id:'+id});
   assert.deepEqual(sharing.sharedSelection('?category='+encodeURIComponent(id),options),option.filter);
   assert.deepEqual(sharing.selectionIds(option.filter,options),[id]);
   assert(words.filter(w=>selection.wordMatchesFilter(w,option.filter)).length>=20);
  }
  else assert.throws(()=>sharing.sharedSelection('?category='+encodeURIComponent(id),options),/Unavailable category/);
  assert(words.filter(w=>w.categoryIds?.includes(id)).every(w=>language===profile.language));
  gates++;
 }
}
for(const e of entries){
 const w=runtime.publishedWords(e.language).find(w=>w.entryId===e.entryId);
 assert(w);assert.equal(w.category,profiles[e.categoryIds[0]].label);
 for(const filter of [{type:'all'},{type:'wordclass',wordClass:'substantiv'},{type:'multi',selections:[{type:'all'},{type:'wordclass',wordClass:'verb'}]}])assert.equal(selection.wordMatchesFilter(w,filter),false);
 assert.equal(selection.wordMatchesFilter(w,{type:'category',categoryKey:'id:'+e.categoryIds[0]}),true);
 assert.deepEqual(exerciseHint(bank,e,e.language),{hint:e.hint,vagueHint:e.vagueHint});
 for(const other of languages.filter(l=>l!==e.language))assert.equal(exerciseHint(bank,e,other),null,'Never silently translate a national exam into another word language');
}
assert.equal(selection.wordMatchesFilter({word:'KATT',category:'Djur',categoryIds:['animals'],difficulty:'easy'},{type:'all'}),true);
const {auditBank}=require('./audit-existing-content.cjs');
const audit=auditBank({...bank,entries});
assert.equal(audit.summary.missingClueLookups,0);
for(const flag of ['missing-direct-clue','missing-indirect-clue','identical-direct-indirect-clue','possible-answer-leak:hint','possible-answer-leak:vagueHint'])assert.equal(audit.summary.flags[flag]??0,0,flag);
const ordinary={...entries[0],categoryIds:['animals'],exerciseKey:undefined};
assert.equal(auditBank({...bank,entries:[ordinary]}).summary.missingClueLookups,8);
const repeated=proofs.filter(p=>p.repeatedAcrossPastExamYears);
console.log(JSON.stringify({entries:entries.length,clues:entries.length*2,languageGates:gates,provenanceRecords:proofs.length,repeatAcrossPastExamYears:repeated.length,counts:Object.fromEntries(languages.map(l=>[l,bank.entries.filter(e=>e.categoryIds.some(id=>profiles[id]?.language===l)).length])),checks:'schema, native input, source types, recurrence boundaries, runtime, actual menu, All words, broad multi-filters, native clue independence, ordinary translation requirements'},null,2));


