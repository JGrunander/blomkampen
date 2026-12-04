const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {root,loadTS}=require('./content-tools.cjs');
const {exerciseHint}=loadTS('src/content/exercises.ts');
const bank=JSON.parse(fs.readFileSync(path.join(root,'src/content/published.json'),'utf8'));
const entries=bank.entries.filter(e=>e.language==='da');
assert(entries.length>0,'Build the Danish catalogue first.');
const byClueLanguage=Object.keys(bank.languageVariants).map(clueLanguage=>{
 const missingEntryIds=entries.filter(e=>{const pair=exerciseHint(bank,e,clueLanguage);return !pair?.hint?.trim()||!pair?.vagueHint?.trim();}).map(e=>e.entryId);
 return {clueLanguage,checked:entries.length,available:entries.length-missingEntryIds.length,missingEntryIds};
});
const result={date:new Date().toISOString(),wordLanguage:'da',catalogueEntries:entries.length,lookups:entries.length*byClueLanguage.length,verification:'Maskinell åtkomst till två icke-tomma ledtrådar. Ingen språk-/pedagogik-/TTS-acceptans.',byClueLanguage};
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(result,null,2)+'\n');
else console.log(JSON.stringify(result,null,2));
if(byClueLanguage.some(row=>row.missingEntryIds.length))process.exitCode=1;
