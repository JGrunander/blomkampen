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
  assert.equal(prepareIcelandicOrdinaryPublication(bank, draft), undefined);
  assert.equal(bank.languageVariants.is, undefined);
  assert.equal(bank.icelandicOrdinaryRelease, undefined);
});

test('a matching simulated approval enables the exact start bank with playable levels in both directions', () => {
  const release = prepareIcelandicOrdinaryPublication(bank, draft, approval);
  const icelandic = release.bank.entries;
  assert.equal(icelandic.length, 424);
  assert(icelandic.every(entry => entry.exerciseType === 'vocabulary' && entry.reviewStatus === 'published'));
  assert.equal(release.bank.languageVariants.is.name, 'Íslenska');
  assert.equal(bank.languageVariants.is, undefined);
  assert.equal(bank.entries.some(entry => entry.language === 'is'), false);

  const {resolveBuiltIcelandicOrdinaryLaunch} = loadContent('src/content/icelandicOrdinaryRelease.ts');
  const launch = resolveBuiltIcelandicOrdinaryLaunch(bank, release);
  const {createIcelandicOrdinaryRoundPicker} = loadContent('src/content/icelandicOrdinaryRounds.ts');
  const picker = createIcelandicOrdinaryRoundPicker(launch.bank, launch.review, launch.levels);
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
  const release = prepareIcelandicOrdinaryPublication(bank, draft, approval);
  const isEntries = release.bank.entries;
  const labelsById = new Map(draft.catalog.categories.map(category => [category.id, category]));
  const onlyIcelandic = {
    ...bank,
    languageVariants: {...bank.languageVariants, ...release.bank.languageVariants},
    categories: bank.categories.map(category => labelsById.get(category.id) ?? category),
    entries: isEntries,
  };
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

test('the runtime rejects entries outside the isolated starter bank', () => {
  const release = prepareIcelandicOrdinaryPublication(bank, draft, approval);
  const {resolveBuiltIcelandicOrdinaryLaunch} = loadContent('src/content/icelandicOrdinaryRelease.ts');
  const [first, ...rest] = release.bank.entries;
  for (const changed of [
    {...first, language: 'sv'},
    {...first, reviewStatus: 'draft'},
    {...first, hintTranslations: undefined},
    {...first, vagueHint: first.hint},
    {...first, entryId: rest[0].entryId},
  ]) {
    const bad = {...release, bank: {...release.bank, entries: [changed, ...rest]}};
    assert.equal(resolveBuiltIcelandicOrdinaryLaunch(bank, bad), undefined);
  }
  assert.equal(resolveBuiltIcelandicOrdinaryLaunch(bank, {...release, bank: undefined}), undefined);
});

test('history counts the isolated starter bank when it is included in a build', () => {
  const {assertRunMatches} = require('./build-progress.cjs');
  const work = {languageContinuation: {latestCheckpoint: 'starter-fixture', current: 'is'}};
  const row = {id: 'starter-fixture', language: 'is', publishedEntries: 0};
  const release = prepareIcelandicOrdinaryPublication(bank, draft, approval);
  const combinedBuild = {...bank, icelandicOrdinaryRelease: release};
  assert.doesNotThrow(() => assertRunMatches(work, [row], bank));
  assert.throws(() => assertRunMatches(work, [row], combinedBuild), /Statushistorikens antal/);
  assert.doesNotThrow(() => assertRunMatches(work, [{...row, publishedEntries: 424}], combinedBuild));
});
