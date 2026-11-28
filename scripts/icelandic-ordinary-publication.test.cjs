const assert = require('node:assert/strict');
const {test} = require('node:test');
const {validation} = require('./content-tools.cjs');
const loadContent = require('./load-content-module.cjs');
const {buildIcelandicStartBank} = require('./icelandic-startbank-catalog.cjs');
const {icelandicOrdinaryReleaseDigests, prepareIcelandicOrdinaryPublication} = require('./icelandic-ordinary-publication.cjs');

const {
  icelandicOrdinaryRelease: previousRelease,
  languageVariants: {is: previousVariant, ...languageVariants},
  ...built
} = require('../src/content/published.json');
const bank = {
  ...built,
  packageId: 'ordinary-publication-test',
  languageVariants,
  entries: built.entries.filter(entry => entry.language !== 'is'),
};
const draft = buildIcelandicStartBank(bank);
const {counts} = draft;
const approval = {
  schemaVersion: 1,
  ...icelandicOrdinaryReleaseDigests(bank, draft),
  review: {
    startBank: {
      selectionDigest: loadContent('src/content/icelandicOrdinaryStartBank.ts').ICELANDIC_ORDINARY_START_BANK.selectionDigest,
      selectedVocabulary: counts.total,
      independentlyAcceptedVocabulary: counts.total,
      directHintsAccepted: counts.total,
      vagueHintsAccepted: counts.total,
      acceptedAnswersAccepted: counts.total,
      voiceAndPronunciationAccepted: counts.total,
    },
    menus: {wordOptionAccepted: true, clueOptionAccepted: true},
    input: {alphabetAccepted: true, acceptedAnswersAccepted: true},
    clues: {
      icelandicWordsWithSwedishCluesAccepted: true,
      swedishWordsWithIcelandicCluesAccepted: true,
      directAndVagueAccepted: true,
    },
    speech: {voiceAndPronunciationAccepted: true},
    devices: {mobileAccepted: true, ipadAccepted: true, desktopAccepted: true},
  },
};

test('without an approval the built bank stays exactly as it was', () => {
  assert.deepEqual(prepareIcelandicOrdinaryPublication(bank, draft), {bank});
  assert.equal(bank.languageVariants.is, undefined);
  assert.equal(bank.icelandicOrdinaryRelease, undefined);
});

test('a matching simulated approval enables the exact start bank with playable levels in both directions', () => {
  const {bank: published, release} = prepareIcelandicOrdinaryPublication(bank, draft, approval);
  assert.equal(published.entries.length - bank.entries.length, 424);
  const icelandic = published.entries.filter(entry => entry.language === 'is');
  assert.equal(icelandic.length, 424);
  assert(icelandic.every(entry => entry.exerciseType === 'vocabulary' && entry.reviewStatus === 'published'));
  assert.equal(published.languageVariants.is.name, 'Íslenska');
  assert(icelandic.every(entry => entry.categoryIds.every(id => published.categories.find(c => c.id === id)?.labels.is)));

  const {createIcelandicOrdinaryRoundPicker} = loadContent('src/content/icelandicOrdinaryRounds.ts');
  const picker = createIcelandicOrdinaryRoundPicker(published, release.review, release.levels);
  for (const level of ['easy', 'medium', 'hard']) {
    assert(picker('is', 'sv', level)?.vagueHint);
    assert(picker('sv', 'is', level)?.hint);
  }
});

test('rejects stale approval or partial review', () => {
  const [first, ...rest] = draft.catalog.entries;
  const modified = {...draft, catalog: {...draft.catalog, entries: [{...first, vagueHint: 'New clue'}, ...rest]}};
  assert.throws(() => prepareIcelandicOrdinaryPublication(bank, modified, approval), /does not match/);
  const firstPeer = bank.entries.find(entry => entry.language === 'sv' && entry.reviewStatus === 'published' &&
    entry.exerciseType === 'vocabulary' && !entry.exerciseKey &&
    draft.catalog.entries.some(peer => peer.conceptId === entry.conceptId));
  const modifiedSwedish = {...bank, entries: bank.entries.map(entry =>
    entry === firstPeer ? {...entry, acceptedAnswers: ['NYTT FACIT']} : entry)};
  assert.throws(() => prepareIcelandicOrdinaryPublication(modifiedSwedish, draft, approval), /does not match/);
  for (const invalid of [null, {...approval, sourceDigest: 'stale'}]) {
    assert.throws(() => prepareIcelandicOrdinaryPublication(bank, draft, invalid), /does not match/);
  }
  assert.throws(() => prepareIcelandicOrdinaryPublication(bank, draft, {
    ...approval, review: {...approval.review, devices: {...approval.review.devices, ipadAccepted: false}},
  }), /requires complete review/);
});

test('publication validation rejects bypassing the reviewed IDs', () => {
  const {bank: published, release} = prepareIcelandicOrdinaryPublication(bank, draft, approval);
  const isEntries = published.entries.filter(entry => entry.language === 'is');
  const onlyIcelandic = {...published, entries: isEntries};
  const options = {
    forPublication: true, enabledLanguages: ['is'], approvedIcelandicEntries: Object.keys(release.levels),
  };
  assert(validation.validatePackage(onlyIcelandic, options).valid);
  assert(!validation.validatePackage(onlyIcelandic, {...options, approvedIcelandicEntries: undefined}).valid);
  assert(!validation.validatePackage({...onlyIcelandic, entries: isEntries.slice(1)}, options).valid);
  assert(!validation.validatePackage({
    ...onlyIcelandic, entries: [{...isEntries[0], exerciseType: 'grammar-completion'}, ...isEntries.slice(1)],
  }, options).valid);
});
