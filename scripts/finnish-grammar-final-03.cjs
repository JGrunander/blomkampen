const assert = require('node:assert/strict');
const fs = require('node:fs');
const {loadTS} = require('./content-tools.cjs');

const bank = JSON.parse(fs.readFileSync('src/content/published.json'));
const levels = JSON.parse(fs.readFileSync('src/content/word-levels.json')).fi;
const {exerciseHint} = loadTS('src/content/exercises.ts');
const languages = Object.keys(bank.languageVariants);

const expected = {
  'practice.fi.inside':['TALOSSA','medium'],
  'practice.fi.out':['KIRJASTOSTA','medium'],
  'practice.fi.into':['KOULUUN','medium'],
  'practice.fi.surface':['PÖYDÄLLÄ','medium'],
  'practice.fi.from-surface':['HYLLYLTÄ','medium'],
  'practice.fi.to-surface':['PÖYDÄLLE','medium'],
  'practice.fi.market-at':['TORILLA','medium'],
  'practice.fi.market-from':['TORILTA','medium'],
  'practice.fi.market-to':['TORILLE','medium'],
  'practice.fi.ongoing-reading':['KIRJAA','hard'],
  'practice.fi.finished-reading':['KIRJAN','hard'],
  'practice.fi.negative-milk':['MAITOA','hard'],
  'practice.fi.some-water':['VETTÄ','hard'],
  'practice.fi.two-apples':['OMENAA','medium'],
  'practice.fi.three-cats':['KISSAA','medium'],
  'practice.fi.flower-owner':['KUKAN','hard'],
  'practice.fi.shop-owner':['KAUPAN','hard'],
  'practice.fi.mat-owner':['MATON','hard'],
  'practice.fi.street-inside':['KADULLA','hard'],
  'practice.fi.table-owner':['PÖYDÄN','hard'],
  'practice.fi.forest-inside':['METSÄSSÄ','medium'],
  'practice.fi.village-inside':['KYLÄSSÄ','medium'],
  'practice.fi.yard-inside':['PIHASSA','medium'],
  'practice.fi.shop-inside':['KAUPASSA','medium'],
  'wordclass.foundation.fi.pronoun.speaker':['MINÄ','easy'],
  'wordclass.foundation.fi.pronoun.addressee':['SINÄ','easy'],
  'wordclass.foundation.fi.pronoun.third-person':['HÄN','easy'],
  'wordclass.foundation.fi.pronoun.we':['ME','easy'],
  'wordclass.foundation.fi.pronoun.addressees':['TE','easy'],
  'wordclass.foundation.fi.pronoun.they':['HE','easy'],
};

const entries = bank.entries.filter((entry) =>
  entry.language === 'fi' && entry.exerciseType === 'grammar-completion');
assert.equal(entries.length, 30);
assert.deepEqual(entries.map((entry) => entry.entryId).sort(), Object.keys(expected).sort());

let clueLookups = 0;
for (const entry of entries) {
  const [answer, level] = expected[entry.entryId];
  assert.deepEqual(entry.acceptedAnswers, [answer], entry.entryId);
  assert.deepEqual(levels[entry.entryId], {word: answer, level}, entry.entryId);
  assert.ok(entry.exerciseKey && entry.inputAlphabetId === 'fi', entry.entryId);
  for (const language of languages) {
    const pair = exerciseHint(bank, entry, language);
    assert.ok(pair?.hint?.trim() && pair.vagueHint?.trim(), entry.entryId + ' ' + language);
    assert.notEqual(pair.hint.trim(), pair.vagueHint.trim(), entry.entryId + ' ' + language);
    clueLookups++;
  }
}

const nativePronounClues = {
  'wordclass.foundation.fi.pronoun.speaker':'Henkilö, joka puhuu itsestään.',
  'wordclass.foundation.fi.pronoun.addressee':'Henkilö, jolle puhutaan.',
  'wordclass.foundation.fi.pronoun.third-person':'Sukupuolesta riippumaton pronomini aiemmin mainitulle henkilölle.',
  'wordclass.foundation.fi.pronoun.we':'Puhuja ja vähintään yksi muu henkilö.',
  'wordclass.foundation.fi.pronoun.addressees':'Useat henkilöt, joille puhutaan.',
  'wordclass.foundation.fi.pronoun.they':'Useita henkilöitä, joista puhuja kertoo.',
};
for (const [entryId, direct] of Object.entries(nativePronounClues)) {
  const entry = entries.find((candidate) => candidate.entryId === entryId);
  assert.equal(exerciseHint(bank, entry, 'fi').hint.split('\n')[0], direct, entryId);
}

console.log({
  reviewedFinnishGrammarEntries: entries.length,
  reviewedCaseAndNumberEntries: 24,
  reviewedPronounEntries: 6,
  clueLookups,
  exactThreeLevelDecisions: entries.length,
});
