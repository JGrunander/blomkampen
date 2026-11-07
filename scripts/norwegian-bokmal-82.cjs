const assert=require('node:assert/strict'),s=require('../content/source/norwegian-bokmal-82.json');
function applyQualifiedCapitalClues(bank){assert.equal(s.entries.length,2);for(const r of s.entries){const e=bank.entries.find(e=>e.entryId===r.entryId);assert.equal(e.language,'nb');assert.equal(e.acceptedAnswers[0],r.expectedAnswer);assert.equal(e.hint,r.expectedHint);assert.equal(e.vagueHint,r.expectedVagueHint);e.hint=r.hint;e.vagueHint=r.vagueHint;}return require('./norwegian-bokmal-83.cjs').applySourceGeographySupport(bank);}
module.exports={applyQualifiedCapitalClues};
