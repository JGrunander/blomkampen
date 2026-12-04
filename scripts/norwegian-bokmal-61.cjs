const assert=require('node:assert/strict'),s=require('../content/source/norwegian-bokmal-61.json');
function applyCrawlingLinks(bank){let count=0;const rows=new Map(s.entries.map(r=>[r.entryId,r]));
 const entries=bank.entries.map(e=>{const r=rows.get(e.entryId);if(!r)return e;count++;
 assert.equal(e.acceptedAnswers[0],r.expectedAnswer);assert.equal(e.hint,r.expectedNativeHint);assert.equal(e.vagueHint,r.expectedNativeVagueHint);assert.deepEqual(e.translationEntryIds,r.expectedTranslations);assert.deepEqual(e.hintTranslations.nb,r.expectedBokmalClue);
 const target=bank.entries.find(t=>t.entryId===r.targetEntryId);assert.equal(target.acceptedAnswers[0],r.expectedTargetAnswer);assert.equal(target.hint,r.expectedTargetHint);
 return {...e,translationEntryIds:{...e.translationEntryIds,nb:r.targetEntryId}};
 });assert.equal(count,2);return require('./norwegian-bokmal-63.cjs').applyContextClues({...bank,entries});
}module.exports={applyCrawlingLinks};
