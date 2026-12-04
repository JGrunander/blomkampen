const assert=require('node:assert/strict'),s=require('../content/source/norwegian-bokmal-74.json');
function applyTreeArticleClues(bank){const e=bank.entries.find(e=>e.entryId===s.entryId);assert.equal(e.acceptedAnswers[0],s.expectedAnswer);assert.equal(Object.keys(s.pairs).length,11);for(const l of ['de','es'])e.hintTranslations[l]=s.pairs[l];return require('./norwegian-bokmal-75.cjs').applyCardinalClueInstructions(bank);}
module.exports={applyTreeArticleClues};
