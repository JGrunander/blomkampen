const assert = require('node:assert/strict');
const fs = require('node:fs');
const {readReviewedBank, loadTS} = require('./content-tools.cjs');
const {auditBank} = require('./audit-existing-content.cjs');

const rows = [
  ['0196', 'LEGO', 'proper-noun', 'easy', 'Rakennuspalikoiden merkki, jonka palat voi napsauttaa yhteen.', 'Samoista pienistä muovipaloista voi rakentaa ensin auton ja sitten talon.'],
  ['0334', 'LUCIAN PÄIVÄ', 'noun', 'medium', 'Joulukuun 13. päivänä vietettävä juhla, johon kuuluu kynttiläkulkueita ja laulua.', 'Pimeään aamuun tuo valoa kulkue, jonka ensimmäisellä laulajalla on kynttiläkruunu.'],
  ['0335', 'RUOTSIN JUHANNUS', 'noun', 'hard', 'Ruotsalainen keskikesän juhla, jossa tanssitaan koristellun salon ympärillä.', 'Kukkaseppeleitä tehdään ja vihreäksi koristellun salon ympärillä voidaan hyppiä kuin pienet sammakot.'],
  ['0386', 'BABBA', 'proper-noun', null, 'Ruskea Babblarna-hahmo, joka pitää saduista.', 'Satu loppui jo, mutta tämä kaveri haluaa vielä jutella siitä.'],
  ['0387', 'BIBBI', 'proper-noun', null, 'Keltainen Babblarna-hahmo, joka tykkää ratkoa pulmia.', 'Kun eteen tulee kinkkinen tehtävä, tämä kaveri pysähtyy miettimään.'],
  ['0388', 'BOBBO', 'proper-noun', null, 'Punainen Babblarna-hahmo, joka tykkää tanssia.', 'Kun seikkailu alkaa, tämä kaveri lähtee matkaan tanssien.'],
  ['0389', 'DADDA', 'proper-noun', null, 'Vihreä Babblarna-hahmo, joka pitää eläimistä ja kasveista.', 'Metsäretkellä tämä kaveri tutkii lehtiä ja matkii eläinten ääniä.'],
  ['0390', 'DIDDI', 'proper-noun', null, 'Vaaleanpunainen Babblarna-hahmo, joka maalaa mielellään.', 'Anna tälle kaverille valkoinen paperi, niin pian siinä on monta väriä.'],
  ['0391', 'DODDO', 'proper-noun', null, 'Sininen Babblarna-hahmo, joka tykkää laulaa ja huolehtii kavereista.', 'Jos joku jää yksin leikin ulkopuolelle, tämä kaveri huomaa sen.'],
];

const reviewPath = 'src/content/reviews/finnish-continuation-04-2026-11-06.json';
const levelPath = 'src/content/word-levels-finnish-continuation.json';
const categoryId = 'legacy-426162626c61726e61';
const applying = process.argv[2] === 'apply';
const bank = applying ? readReviewedBank() : JSON.parse(fs.readFileSync('src/content/published.json'));
const {exerciseHint, equivalentEntry} = loadTS('src/content/exercises.ts');
const languages = Object.keys(bank.languageVariants);
const review = JSON.parse(fs.readFileSync(reviewPath));
const levels = JSON.parse(fs.readFileSync(levelPath));
let lookups = 0;

for (const [suffix, answer, partOfSpeech, level, hint, vagueHint] of rows) {
  const conceptId = 'legacy.sv.' + suffix;
  const entryId = conceptId + '.fi';
  const peers = bank.entries.filter(e => e.conceptId === conceptId && e.language !== 'fi' && e.reviewStatus === 'published');
  assert.deepEqual(new Set(peers.map(e => e.language)), new Set(languages.filter(lang => lang !== 'fi')));
  const canonical = peers.find(e => e.language === 'sv');
  assert.equal(level === null, canonical.categoryIds.includes(categoryId));
  for (const character of answer) assert.ok(character === ' ' || bank.languageVariants.fi.alphabet.includes(character), answer);
  for (const clue of [hint, vagueHint]) assert.ok(!clue.toLocaleUpperCase('fi').includes(answer), answer);

  if (applying) {
    assert.ok(!bank.entries.some(e => e.language === 'fi' && (e.conceptId === conceptId || e.acceptedAnswers.includes(answer))), answer);
    review.entries.push({
      entryId, conceptId, language: 'fi', categoryIds: canonical.categoryIds,
      displayWord: answer, acceptedAnswers: [answer], hint, vagueHint,
      difficulty: level === null || level === 'easy' ? 'easy' : 'hard',
      exerciseType: 'vocabulary', inputAlphabetId: 'fi', reviewStatus: 'published',
      partOfSpeech, partOfSpeechReviewed: true, learningGoals: [],
      reviewNote: 'Finnish clues and answer reviewed individually. Babblarna names follow the publisher.',
    });
    if (level) levels.fi[entryId] = {word: answer, level};
    continue;
  }

  const target = bank.entries.find(e => e.entryId === entryId);
  assert.ok(target, entryId);
  assert.deepEqual(target.categoryIds, canonical.categoryIds);
  assert.equal(target.acceptedAnswers[0], answer);
  assert.equal(levels.fi[entryId]?.level ?? null, level);
  for (const language of languages) {
    const clue = exerciseHint(bank, target, language);
    assert.ok(clue?.hint && clue.vagueHint && clue.hint !== clue.vagueHint, entryId + ' ' + language);
    lookups++;
  }
  for (const peer of peers) {
    assert.equal(equivalentEntry(bank, peer, 'fi')?.entryId, entryId, peer.entryId);
    const clue = exerciseHint(bank, peer, 'fi');
    assert.equal(clue?.hint, hint, peer.entryId);
    assert.equal(clue?.vagueHint, vagueHint, peer.entryId);
    lookups++;
  }
}

if (applying) {
  review.categoryLabels[categoryId] = {...review.categoryLabels[categoryId], fi: 'Babblarna'};
  fs.writeFileSync(reviewPath, JSON.stringify(review) + '\n');
  fs.writeFileSync(levelPath, JSON.stringify(levels, null, 2) + '\n');
} else {
  const audit = auditBank(bank).summary;
  console.log({lookups, entries: audit.entries, vocabulary: audit.vocabularyEntries,
    missing: audit.missingClueLookups, finnishMissing: audit.flags['missing-clue-language:fi']});
}
