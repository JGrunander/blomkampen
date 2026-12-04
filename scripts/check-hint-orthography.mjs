// Run with Node 22.6+ (Node 22 needs --experimental-strip-types).
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {stripTypeScriptTypes} from 'node:module';
import {fileURLToPath} from 'node:url';
import {formatHintText, formatEntryHint, formatCatalogHints} from '../src/content/hintOrthography.ts';
import {exerciseHint} from '../src/content/exercises.ts';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const meta=JSON.parse(fs.readFileSync(path.join(root,'src/content/catalog/meta.json')));
const source={...meta,entries:meta.entryShards.flatMap(file=>JSON.parse(fs.readFileSync(path.join(root,'src/content/catalog',file))))};
const snapshot=JSON.stringify(source);
const bank=formatCatalogHints(source);
assert.equal(JSON.stringify(source),snapshot,'Never mutate editorial source/signatures');
assert.deepEqual(formatCatalogHints(bank),bank,'Formatting must be idempotent');
const cases=[
 ['sv','före de övriga\nHon kom ___.','Före de övriga.\nHon kom ___.'],
 ['sv','___ springer hem.','___ springer hem.'],
 ['sv','ett ord med å, ä och ö','Ett ord med å, ä och ö.'],
 ['sv','Vilket djur?','Vilket djur?'],
 ['sv','Motsatsen till ”liten”','Motsatsen till ”liten”.'],
 ['en','a small pet','A small pet.'],
 ['sr','велика брзина','Велика брзина.'],
 ['de','ein kleines Haus','Ein kleines Haus.'],
 ['de','Land, dessen Hauptstadt Washington, D.C. ist.','Land, dessen Hauptstadt Washington, D.C. ist.'],
 ['fr','à grande vitesse','À grande vitesse.'],
 ['fr','Elle ___ une pomme. (manger)','Elle ___ une pomme. (manger)'],
 ['es','¿Qué animal es?','¿Qué animal es?'],
 ['es','a gran velocidad','A gran velocidad.'],
 ['zh-Hans','速度很快','速度很快。'],
 ['ja','速い動き','速い動き。'],
 ['ko','빠른 속도','빠른 속도.'],
 ['sv','___','___'],
];
for(const [language,input,expected] of cases)assert.equal(formatHintText(input,language),expected);
assert.equal(formatEntryHint('en ledtråd\n私は___',{language:'ja'},'sv'),'En ledtråd.\n私は___。');
const counts={};let checkedFields=0,changedFields=0,lookups=0;
function compare(oldValue,newValue,language){
 if(typeof oldValue!=='string')return;
 checkedFields++;counts[language]??={checkedFields:0,changedFields:0};counts[language].checkedFields++;
 if(oldValue!==newValue){changedFields++;counts[language].changedFields++;}
}
for(let i=0;i<source.entries.length;i++){
 const old=source.entries[i],entry=bank.entries[i];
 const {hint:h1,vagueHint:v1,hintTranslations:t1,exercisePrompt:p1,...before}=old;
 const {hint:h2,vagueHint:v2,hintTranslations:t2,exercisePrompt:p2,...after}=entry;
 assert.deepEqual(after,before,'Answers, levels and metadata: '+old.entryId);
 if(old.reviewStatus!=='published')continue;
 for(const field of ['hint','vagueHint'])compare(old[field],entry[field],old.language);
 for(const [language,pair] of Object.entries(old.hintTranslations??{}))
  for(const field of ['hint','vagueHint'])compare(pair[field],entry.hintTranslations[language][field],language);
 if(entry.supportClueKey){
  for(const language of Object.keys(meta.languageVariants)){
   const pair=exerciseHint(bank,entry,language),meaning=bank.clueSets[entry.supportClueKey][language];
   assert.ok(pair?.hint&&pair.vagueHint&&pair.hint!==pair.vagueHint);
   assert.ok(pair.hint.startsWith(meaning.hint));
   assert.ok(pair.vagueHint.startsWith(meaning.vagueHint));
   if(entry.exercisePrompt!=='___')for(const field of ['hint','vagueHint'])assert.ok(pair[field].endsWith('\n'+entry.exercisePrompt));
   lookups++;
  }
  assert.deepEqual(exerciseHint(bank,entry,entry.language),{hint:entry.hint,vagueHint:entry.vagueHint});
 }
}
for(const [key,set] of Object.entries(source.clueSets))for(const [language,pair] of Object.entries(set))
 for(const field of ['hint','vagueHint'])compare(pair[field],bank.clueSets[key][language][field],language);
const example=bank.entries.find(e=>e.entryId==='wordclass.20261101.sv.adverb.062.0');
assert.equal(exerciseHint(bank,example,'sv').hint,'Före de övriga.\nHon kom ___.');
assert.equal(exerciseHint(bank,example,'ja').hint.split('\n').at(-1),'Hon kom ___.');
assert.ok(fs.readFileSync(path.join(root,'src/components/HintCard.tsx'),'utf8').includes('whitespace-pre-line'));
const helperSource=stripTypeScriptTypes(fs.readFileSync(path.join(root,'src/utils/hintLanguageHelper.ts'),'utf8'))
 .replace(/^import .*;\s*$/gm,'').replace(/export /g,'');
const helper=vm.runInNewContext(helperSource+'; getHintInLanguage',{publishedCatalog:bank,exerciseHint,formatHintText});
const word={entryId:example.entryId,hint:example.hint,vagueHint:example.vagueHint,category:'Ordklasser',word:'FÖRST'};
assert.equal(helper(word,'sv','sv').hint,'Före de övriga.\nHon kom ___.');
assert.equal(helper(word,'sv','sv').category,'Ordklasser');
assert.equal(helper(word,'sv','ja').hint.split('\n').at(-1),'Hon kom ___.');
assert.equal(helper({...word,clueLanguage:'sv',hint:'lärarens egen ledtråd'},'sv','sv').hint,'Lärarens egen ledtråd.');
assert.ok(fs.readFileSync(path.join(root,'src/content/runtime.ts'),'utf8').includes('formatCatalogHints(data'));
const report={scope:'Sentence starts, terminal punctuation and explicit clue/context boundaries; not a new semantic review',publishedEntries:bank.entries.filter(e=>e.reviewStatus==='published').length,checkedFields,changedFields,sharedClueLookups:lookups,perLanguage:counts};
if(process.argv.includes('--write'))fs.writeFileSync(path.join(root,'docs/content-review/hint-orthography-2026-11-01.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
