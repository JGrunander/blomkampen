// Inventory canonical geography concepts without mistaking map drafts for word questions.
const fs=require('node:fs'),path=require('node:path');
const {readBank}=require('./catalog-shards.cjs');
function inventory(bank){
 const languages=Object.keys(bank.languageVariants),words=new Set(['vocabulary','character-vocabulary','kana-reading','hangul-vocabulary']);
 const codes=[...new Set(bank.entries.flatMap(e=>{const m=/^geo\.(?:country|capital)\.([A-Z]{2})$/.exec(e.conceptId);return m?[m[1]]:[];}))].sort();
 const cityStates=new Set(['MC','VA']);
 function group(conceptId){
  const all=bank.entries.filter(e=>e.conceptId===conceptId),published=all.filter(e=>e.reviewStatus==='published'&&words.has(e.exerciseType));
  return {publishedWordEntries:published.length,publishedWordLanguages:languages.filter(l=>published.some(e=>e.language===l)),missingWordLanguages:languages.filter(l=>!published.some(e=>e.language===l)),unpublishedEntries:all.filter(e=>e.reviewStatus!=='published').length,publishedMapEntries:all.filter(e=>e.reviewStatus==='published'&&e.exerciseType==='country-map').length,ambiguousWordLanguages:languages.filter(l=>published.filter(e=>e.language===l).length>1)};
 }
 const countries=codes.map(code=>({code,cityState:cityStates.has(code),country:group('geo.country.'+code),capital:group('geo.capital.'+code)}));
 const southAfricanCapitalRoles={administrative:group('geo.capital.ZA'),legislative:group('geo.city.ZA.capetown'),judicial:group('geo.city.ZA.bloemfontein')};
 return {schemaVersion:1,scope:'Canonical geo.country.XX and geo.capital.XX concepts present in this catalog, not a complete world target list. Missing canonical concepts must also be checked by word and semantic links before adding entries. City-states MC/VA are represented once; no separate capital settlement is required. South African capital functions are inventoried separately; geo.capital.ZA means administrative only.',languages,countryConcepts:codes.length,countriesWithoutCompleteWordCoverage:countries.filter(c=>c.country.missingWordLanguages.length).map(c=>c.code),capitalConceptsWithoutCompleteWordCoverage:countries.filter(c=>!c.cityState&&c.capital.missingWordLanguages.length).map(c=>c.code),southAfricanCapitalRoles,countries};
}
module.exports={inventory};
if(require.main===module){const report=inventory(readBank()),out=path.resolve(__dirname,'../docs/content-review/geography-coverage.json');if(process.argv.includes('--write'))fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({countryConcepts:report.countryConcepts,countriesWithoutCompleteWordCoverage:report.countriesWithoutCompleteWordCoverage,capitalConceptsWithoutCompleteWordCoverage:report.capitalConceptsWithoutCompleteWordCoverage}));}
