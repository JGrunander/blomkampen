const assert=require('node:assert/strict'),s=require('../content/source/norwegian-bokmal-66.json');
function applyTitleClues(bank){const byId=new Map(bank.entries.map(e=>[e.entryId,e]));let count=0;for(const r of s.entries){const e=byId.get(r.entryId);assert.equal(e.acceptedAnswers[0],r.expectedAnswer);assert.equal(e.hint,r.expectedHint);assert.equal(e.vagueHint,r.expectedVagueHint);assert.equal(e.conceptId,r.expectedConceptId);assert.equal(e.language,r.sourceLanguage);
 for(const [l,p] of Object.entries(r.pairs)){assert.notEqual(l,e.language);assert.notEqual(l,'sv');assert.notEqual(p.hint,p.vagueHint);assert.ok(!p.hint.toUpperCase().includes(r.expectedAnswer));assert.ok(!p.vagueHint.toUpperCase().includes(r.expectedAnswer));count++;}
 e.hintTranslations={...e.hintTranslations,...r.pairs};}assert.equal(count,153);return require('./norwegian-bokmal-68.cjs').applyNorwegianEditionClues(bank);}
module.exports={applyTitleClues};
