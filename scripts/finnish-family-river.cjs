const assert = require('node:assert/strict');
const fs = require('node:fs');
const {readReviewedBank, loadTS} = require('./content-tools.cjs');
const {auditBank} = require('./audit-existing-content.cjs');

const reviewPath = 'src/content/reviews/finnish-continuation-04-2026-11-06.json';
const levelsPath = 'src/content/word-levels-finnish-continuation.json';
const rows = {
  'legacy.sv.0163': {
    answers: ['SUURI JOKI'],
    hint: 'Leveä luonnollinen vesiuoma, jossa virtaa paljon vettä.',
    vagueHint: 'Sen ylittämiseen voidaan tarvita pitkä silta, ja sen vedet voivat päätyä mereen.',
    level: 'medium',
  },
  'shared.extra.uncle': {
    answers: ['SETÄ', 'ENO'],
    hint: 'Isäsi tai äitisi veli.',
    vagueHint: 'Hänellä ja toisella vanhemmallasi on yhteiset vanhemmat. Hän on mies.',
    level: 'easy',
  },
  'shared.extra.aunt': {
    answers: ['TÄTI'],
    hint: 'Äitisi tai isäsi sisar.',
    vagueHint: 'Hän on nainen, joka on kasvanut toisen vanhempasi sisaruksena.',
    level: 'easy',
  },
  'shared.extra.nephew': {existing: 'sync.fi.shared.extra.nephew'},
  'shared.extra.niece': {existing: 'sync.fi.shared.extra.niece'},
};

const applying = process.argv[2] === 'apply';
const bank = readReviewedBank();
const {exerciseHint, equivalentEntry} = loadTS('src/content/exercises.ts');
const languages = Object.keys(bank.languageVariants);
const review = JSON.parse(fs.readFileSync(reviewPath));
const levels = JSON.parse(fs.readFileSync(levelsPath));
const published = JSON.parse(fs.readFileSync('src/content/published.json'));
let peerChecks = 0;
let finnishChecks = 0;

for (const [conceptId, row] of Object.entries(rows)) {
  const targetId = row.existing ?? conceptId + '.fi';
  const peers = bank.entries.filter(e => e.conceptId === conceptId && e.language !== 'fi' && e.reviewStatus === 'published');
  assert.equal(peers.length, languages.length - 1, conceptId);
  let target = bank.entries.find(e => e.entryId === targetId);
  if (applying && !row.existing) {
    assert.ok(!target, targetId);
    const swedish = peers.find(e => e.language === 'sv');
    for (const answer of row.answers) {
      for (const character of answer) assert.ok(character === ' ' || bank.languageVariants.fi.alphabet.includes(character), answer);
    }
    target = {
      entryId: targetId, conceptId, language: 'fi',
      categoryIds: swedish.categoryIds, displayWord: row.answers[0], acceptedAnswers: row.answers,
      hint: row.hint, vagueHint: row.vagueHint, difficulty: row.level === 'easy' ? 'easy' : 'hard',
      exerciseType: 'vocabulary', reviewStatus: 'published', inputAlphabetId: 'fi',
      partOfSpeech: 'noun', partOfSpeechReviewed: true, learningGoals: [],
      reviewNote: 'Finnish answer and clues reviewed per concept.',
    };
    review.entries.push(target);
    levels.fi[targetId] = {word: row.answers[0], level: row.level};
  }
  assert.ok(target, targetId);
  if (applying) {
    for (const peer of peers) {
      if (exerciseHint(bank, peer, 'fi')) continue;
      assert.ok(!review.patches[peer.entryId], peer.entryId);
      const changes = row.existing && peer.exerciseType === 'vocabulary'
        ? {translationEntryIds: {...peer.translationEntryIds, fi: targetId}}
        : row.existing && peer.conceptId !== target.conceptId
          ? {hintTranslations: {...peer.hintTranslations, fi: {hint: target.hint, vagueHint: target.vagueHint}}}
          : null;
      if (changes) review.patches[peer.entryId] = {expectedAnswer: peer.acceptedAnswers[0], changes};
    }
    continue;
  }
  const runtimeTarget = published.entries.find(e => e.entryId === targetId);
  for (const language of languages) {
    const pair = exerciseHint(published, runtimeTarget, language);
    assert.ok(pair?.hint && pair.vagueHint && pair.hint !== pair.vagueHint, targetId + ' ' + language);
    finnishChecks++;
  }
  for (const peer of peers) {
    const runtimePeer = published.entries.find(e => e.entryId === peer.entryId);
    const pair = exerciseHint(published, runtimePeer, 'fi');
    assert.ok(pair?.hint && pair.vagueHint && pair.hint !== pair.vagueHint, peer.entryId);
    if (!row.existing) assert.equal(equivalentEntry(published, runtimePeer, 'fi')?.entryId, targetId);
    peerChecks++;
  }
}

if (applying) {
  fs.writeFileSync(reviewPath, JSON.stringify(review) + '\n');
  fs.writeFileSync(levelsPath, JSON.stringify(levels, null, 2) + '\n');
} else {
  const audit = auditBank(published).summary;
  console.log({peerChecks, finnishChecks, entries: audit.entries,
    vocabulary: audit.vocabularyEntries, missing: audit.missingClueLookups,
    finnishMissing: audit.flags['missing-clue-language:fi']});
}
