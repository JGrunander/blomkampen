const assert = require('node:assert/strict');
const fs = require('node:fs');
const source = require('../content/source/norwegian-bokmal-32.json');
const idFor = row => `practice.nb.${row.key}`;
function applyNativeGrammar(bank) {
  const entries = [...bank.entries];
  const clueSets = {...bank.clueSets};
  const languages = Object.keys(bank.languageVariants).sort();
  for (const row of source.rows) {
    const id = idFor(row);
    assert.ok(!entries.some(e => e.entryId === id), id);
    assert.deepEqual(Object.keys(row.clues).sort(), languages, id);
    assert.equal((row.prompt.match(/___/g) ?? []).length, 1, id);
    assert.ok(!clueSets[id], id);
    clueSets[id] = row.clues;
    const append = s => s + '\n' + row.prompt;
    entries.push({
      entryId:id, conceptId:id, exerciseKey:id, supportClueKey:id,
      language:'nb', categoryIds:['practice-wordclasses'],
      displayWord:row.answer, acceptedAnswers:[row.answer,...(row.alternatives ?? [])],
      hint:append(row.clues.nb.hint), vagueHint:append(row.clues.nb.vagueHint),
      difficulty:row.level === 'easy' ? 'easy' : 'hard',
      exerciseType:'grammar-completion', exercisePrompt:row.prompt,
      practiceKind:'sentence-completion', partOfSpeech:row.partOfSpeech,
      partOfSpeechReviewed:true, reviewStatus:'published', inputAlphabetId:'nb',
      ...(['present','past-read','past-write','perfect-go'].includes(row.key) && {learningGoals:['tense']}),
      reviewNote:source.review,
    });
  }
  return require('./norwegian-bokmal-33.cjs').applyNurseryLyrics({...bank, entries, clueSets, categories:bank.categories.map(c => c.id === 'practice-wordclasses' ? {...c,labels:{...c.labels,nb:'Grammatikk i setninger'}} : c)});
}
if (require.main === module) {
  const {loadTS} = require('./content-tools.cjs');
  const {exerciseHint,equivalentEntry} = loadTS('src/content/exercises.ts');
  const bank = JSON.parse(fs.readFileSync('src/content/published.json'));
  const levels = JSON.parse(fs.readFileSync('src/content/word-levels-norwegian-continuation.json')).nb;
  let lookups = 0;
  const distribution = {easy:0,medium:0,hard:0};
  for (const row of source.rows) {
    const e = bank.entries.find(e => e.entryId === idFor(row));
    assert.ok(e, row.key);
    assert.equal(e.exercisePrompt,row.prompt);
    assert.deepEqual(e.acceptedAnswers,[row.answer,...(row.alternatives ?? [])]);
    assert.deepEqual(levels[e.entryId],{word:row.answer,level:row.level});
    distribution[row.level]++;
    for(const answer of e.acceptedAnswers) assert.ok([...answer].every(c=>bank.languageVariants.nb.alphabet.includes(c)), e.entryId);
    for (const language of Object.keys(bank.languageVariants)) {
      const pair = exerciseHint(bank,e,language);
      assert.equal(pair.hint,row.clues[language].hint+'\n'+row.prompt);
      assert.equal(pair.vagueHint,row.clues[language].vagueHint+'\n'+row.prompt);
      assert.notEqual(pair.hint,pair.vagueHint);
      if(language!=='nb') assert.equal(equivalentEntry(bank,e,language),null,'Native contexts must not become translated exercises');
      lookups++;
    }
  }
  assert.equal(lookups,286);
  console.log({nativeBokmalGrammar:source.rows.length,realClueLookups:lookups,distribution});
}
module.exports = {applyNativeGrammar};
