const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),b=JSON.parse(fs.readFileSync(path.join(root,'src/content/published.json'))),d=JSON.parse(fs.readFileSync(path.join(root,'content/source/existing-review-decisions.json')));
const {entrySignature,auditBank}=require('./audit-existing-content.cjs'),{loadTS}=require('./content-tools.cjs'),{exerciseHint}=loadTS('src/content/exercises.ts');
const entries=b.entries.filter(e=>Object.hasOwn(d.secondReviewSignatures,e.entryId)),languages=Object.keys(b.languageVariants);assert.equal(entries.length,6043);assert.equal(languages.length,9);assert.equal(Object.keys(d.secondReviewSignatures).length,6043);
let lookups=0,peerChecks=0;
for(const e of entries){
 assert.equal(d.secondReviewSignatures[e.entryId],entrySignature(e),'Missing/stale second review '+e.entryId);
 for(const language of languages){
  const actual=exerciseHint(b,e,language);assert(actual?.hint?.trim()&&actual?.vagueHint?.trim(),e.entryId+' '+language);assert.notEqual(actual.hint.trim(),actual.vagueHint.trim());lookups++;
  const source=e.supportCluesFromEntryId?b.entries.find(p=>p.entryId===e.supportCluesFromEntryId):e;assert(source);
  const peers=entries.filter(p=>p.language===language&&p.conceptId===source.conceptId);
  const linked=e.translationEntryIds?.[language],peer=language===e.language?e:e.supportCluesFromEntryId?(peers.length===1?peers[0]:null):linked?entries.find(p=>p.entryId===linked):peers.length===1?peers[0]:null;
  // Explicit form instructions can be intentionally different from a peer.
  // Reviewed source-linked variants must always show their source's clues.
  if(peer&&(language===e.language||e.supportCluesFromEntryId||!e.hintTranslations?.[language])){
   for(const f of ['hint','vagueHint'])assert.equal(actual[f],peer[f],e.entryId+' '+language+' '+f);peerChecks++;
  }
 }
}
assert.equal(lookups,54387);const audit=auditBank(b,[],d);assert.equal(audit.summary.unresolvedLevelConflicts,0);
const nordic=b.categories.find(c=>c.filterKey==='Skandinavien');for(const [l,label]of Object.entries({de:'🌍 Nordische Länder',es:'🌍 Países nórdicos','zh-Hans':'🌍 北欧国家',ja:'🌍 北欧諸国',ko:'🌍 북유럽 국가'}))assert.equal(nordic.labels[l],label);
console.log(`PASS: 6043 current second reviews; ${lookups} usable language lookups; ${peerChecks} native/linked peer comparisons; zero unresolved level conflicts; five Nordic labels.`);
