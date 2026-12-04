// Import reviewed, source-linked country exam vocabulary without resharding history.
// Run: node scripts/import-exam-vocabulary.cjs
const fs=require('node:fs'),path=require('node:path');
const {root,readBank,validation}=require('./content-tools.cjs');
const profiles=require('../src/content/examProfiles.json');
const file='content/source/exam-vocabulary-2026-11-02.json';
const source=JSON.parse(fs.readFileSync(path.join(root,file),'utf8'));
const metaPath=path.join(root,'src/content/catalog/meta.json');
const meta=JSON.parse(fs.readFileSync(metaPath,'utf8'));
const shard='entries-14.json';
const bank=readBank(),ids=new Set(bank.entries.map(e=>e.entryId));
const incoming=source.entries;
const languages=Object.keys(bank.languageVariants);
const regions={'hogskoleprovet-sv':'SE','sat-en':'US','pau-es':'ES','bac-francais-fr':'FR','abitur-de':'DE','prijemni-sr':'RS','gaokao-zh-Hans':'CN','common-test-ja':'JP','suneung-ko':'KR'};
for(const [id,profile] of Object.entries(profiles)){
 const name=profile.label.split(/[(（]/u)[0].trim();
 const labels=Object.fromEntries(languages.map(language=>{
  const country=new Intl.DisplayNames([bank.languageVariants[language].locale],{type:'region'}).of(regions[id]);
  return [language,language===profile.language?profile.label:name+' ('+country+')'];
 }));
 let category=meta.categories.find(c=>c.id===id);
 if(category)category.labels=labels;
 else meta.categories.push({id,filterKey:id,labels});
}
const seen=new Set();
for(const e of incoming){
 if(seen.has(e.entryId)||!profiles[e.categoryIds[0]]||e.categoryIds.length!==1||profiles[e.categoryIds[0]].language!==e.language)throw Error('Invalid exam identity: '+e.entryId);
 seen.add(e.entryId);
 const proof=source.manifest.entries.find(p=>p.entryId===e.entryId);
 if(!proof?.occurrences?.length)throw Error('Missing source evidence: '+e.entryId);
 for(const o of proof.occurrences){
  const s=source.manifest.sources[o.sourceId];
  if(!s||s.language!==e.language||!s.url.startsWith('https://')||(!o.page&&!o.locator)||!proof.printedForms.includes(o.form))throw Error('Invalid source evidence: '+e.entryId);
 }
 if(ids.has(e.entryId)&&!meta.entryShards.includes(shard))throw Error('ID already exists outside exam shard');
}
const result=validation.validatePackage({...meta,entries:incoming},{forPublication:true,enabledLanguages:languages,availableInputModes:['alphabet','kana','hangul','hanzi-tiles']});
if(!result.valid)throw Error(JSON.stringify(result.issues,null,2));
if(!meta.entryShards.includes(shard)){meta.entryShards.push(shard);meta.revision++;}
fs.writeFileSync(path.join(root,'src/content/catalog',shard),JSON.stringify(incoming,null,1)+'\n');
fs.writeFileSync(metaPath,JSON.stringify(meta,null,1)+'\n');
console.log('Imported '+incoming.length+' country-specific exam words into '+shard+'.');

