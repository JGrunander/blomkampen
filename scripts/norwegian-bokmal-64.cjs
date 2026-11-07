const assert=require('node:assert/strict'),s=require('../content/source/norwegian-bokmal-64.json');
function applyAgreementCopies(bank){const byId=new Map(bank.entries.map(e=>[e.entryId,e]));for(const r of s.entries){const e=byId.get(r.entryId);assert.equal(e.acceptedAnswers[0],r.expectedAnswer);assert.deepEqual(e.hintTranslations[r.clueLanguage],r.expectedPair);e.hintTranslations={...e.hintTranslations,[r.clueLanguage]:r.pair};}return require('./norwegian-bokmal-65.cjs').applyContextMeanings(bank);}
module.exports={applyAgreementCopies};
