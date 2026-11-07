const assert=require('node:assert/strict'),s=require('../content/source/norwegian-bokmal-77.json');
function applyCompleteKanaTitle(bank){const e=bank.entries.find(e=>e.entryId===s.entryId);assert.equal(e.language,'ja');assert.equal(e.acceptedAnswers[0],s.expectedAnswer);assert.equal(e.reading,s.expectedReading);assert.ok(/^[\p{Script=Hiragana}\p{Script=Katakana}\sー]+$/u.test(s.word));e.acceptedAnswers=[s.word];e.displayWord=s.word;e.reading=s.reading;e.answerUnits=Array.from(s.word);return bank;}
module.exports={applyCompleteKanaTitle};
