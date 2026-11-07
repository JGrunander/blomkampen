const assert=require('node:assert/strict'),s=require('../content/source/norwegian-bokmal-56.json');
function applySemanticCorrections(bank){let count=0;const entries=bank.entries.map(e=>{
 if(e.entryId===s.cube.entryId){count++;assert.equal(e.acceptedAnswers[0],s.cube.expectedAnswer);assert.deepEqual(e.hintTranslations,s.cube.expectedTranslations);return {...e,hintTranslations:{...e.hintTranslations,...s.cube.translations}};}
 if(e.entryId===s.sitting.entryId){count++;assert.equal(e.acceptedAnswers[0],s.sitting.expectedAnswer);assert.equal(e.hint,s.sitting.expectedHint);assert.equal(e.vagueHint,s.sitting.expectedVagueHint);return {...e,hint:s.sitting.hint,vagueHint:s.sitting.vagueHint};}
 return e;});assert.equal(count,2);return require('./norwegian-bokmal-57.cjs').applyContextSupport({...bank,entries});
}module.exports={applySemanticCorrections};
