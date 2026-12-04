const assert=require('node:assert/strict'),fs=require('node:fs');
const source=require('../content/source/norwegian-bokmal-60.json');
function applyBokmalClueRepairs(bank){let count=0;const rows=new Map(source.entries.map(r=>[r.entryId,r]));
 const entries=bank.entries.map(e=>{const r=rows.get(e.entryId);if(!r)return e;count++;
 assert.equal(e.acceptedAnswers[0],r.expectedAnswer);assert.equal(e.hint,r.expectedNativeHint);assert.equal(e.vagueHint,r.expectedNativeVagueHint);
 for(const [l,pair] of Object.entries(r.translations)){
  assert.deepEqual(e.hintTranslations[l],r.expectedTranslations[l]);assert.notEqual(pair.hint,pair.vagueHint);
  for(const text of [pair.hint,pair.vagueHint]){assert.ok(text.endsWith('。')||text.endsWith('？'));assert.ok(!/[.：:]$|。\.|です。ぞうはです|___/.test(text));assert.ok(!text.includes(r.expectedAnswer));}
 }
 return {...e,hintTranslations:{...e.hintTranslations,...r.translations}};
 });assert.equal(count,52);return require('./norwegian-bokmal-61.cjs').applyCrawlingLinks({...bank,entries});
}
if(require.main===module){const {loadTS}=require('./content-tools.cjs'),{exerciseHint}=loadTS('src/content/exercises.ts');const b=JSON.parse(fs.readFileSync('src/content/published.json'));let count=0;
 for(const r of source.entries){const e=b.entries.find(e=>e.entryId===r.entryId);for(const [l,pair] of Object.entries(r.translations)){const actual=exerciseHint(b,e,l);assert.equal(actual.hint,pair.hint);assert.equal(actual.vagueHint,pair.vagueHint);count++;}}console.log({reviewedBokmalEntries:52,replacedCluePairs:count,reviewedClueSentences:count*2});}
module.exports={applyBokmalClueRepairs};
