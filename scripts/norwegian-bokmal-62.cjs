const assert=require('node:assert/strict'),fs=require('node:fs'),s=require('../content/source/norwegian-bokmal-62.json');
const {loadTS}=require('./content-tools.cjs'),{exerciseHint}=loadTS('src/content/exercises.ts');
const b=JSON.parse(fs.readFileSync('src/content/published.json'));let lookups=0;
assert.equal(s.entries.length,46);
for(const r of s.entries){const e=b.entries.find(e=>e.entryId===r.entryId);assert.equal(e.language,'nb');assert.equal(e.acceptedAnswers[0],r.expectedAnswer);assert.equal(e.hint,r.expectedNativeHint);assert.equal(e.vagueHint,r.expectedNativeVagueHint);assert.ok(r.reviewDecision.length>50);
 for(const [l,pair] of Object.entries(r.reviewedClues)){const p=exerciseHint(b,e,l);assert.equal(p.hint,pair.hint);assert.equal(p.vagueHint,pair.vagueHint);assert.notEqual(p.hint,p.vagueHint);for(const text of [p.hint,p.vagueHint]){assert.ok(text.endsWith('。'));assert.ok(!text.includes('。.'));assert.ok(!text.includes(r.expectedAnswer));}lookups++;}
}
console.log({individuallyReviewedEntries:46,existingCluePairsReviewedAndRetained:lookups,newWords:0,newCluePairs:0});
