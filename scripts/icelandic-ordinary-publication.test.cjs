const assert = require('node:assert/strict');
const {test} = require('node:test');
const {validation} = require('./content-tools.cjs');
const loadContent = require('./load-content-module.cjs');
const {buildIcelandicStartBank} = require('./icelandic-startbank-catalog.cjs');
const {icelandicOrdinaryReleaseDigests, prepareIcelandicOrdinaryPublication} = require('./icelandic-ordinary-publication.cjs');
const reverseClueSources = require('../content/source/icelandic-ordinary-reverse-clues.json');
const reverseLinks = require('../content/source/icelandic-ordinary-reverse-links.json');
const forwardClues = require('../content/source/icelandic-ordinary-forward-clues.json');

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

test('keeps exact Icelandic answers out of the native starter clues', () => {
  const words = text => ` ${(text.normalize('NFC').toLocaleUpperCase('is')
    .match(/[\p{L}\p{M}\p{N}]+/gu) ?? []).join(' ')} `;
  for (const entry of draft.catalog.entries) {
    for (const field of ['hint', 'vagueHint']) {
      for (const answer of entry.acceptedAnswers) {
        assert(!words(entry[field]).includes(words(answer)), `${entry.entryId}/${field} contains ${answer}`);
      }
    }
  }
});

test('applies reviewed Swedish direct clues to the same frozen Icelandic answers', () => {
  const {resolveBuiltIcelandicOrdinaryLaunch} = loadContent('src/content/icelandicOrdinaryRelease.ts');
  const {createIcelandicOrdinaryRoundPicker} = loadContent('src/content/icelandicOrdinaryRounds.ts');
  const {formatHintText} = loadContent('src/content/hintOrthography.ts');
  const release = prepareIcelandicOrdinaryPublication(bank, draft, approval);
  const launch = resolveBuiltIcelandicOrdinaryLaunch(bank, release);
  const picker = createIcelandicOrdinaryRoundPicker(launch.bank, launch.review, launch.levels, () => 0);
  const rounds = new Map(Array.from({length: picker.countWords('is', 'easy')}, () => {
    const round = picker('is', 'sv', 'easy');
    return [round.entryId, round];
  }));
  assert.equal(rounds.size, 80);
  const reviewed = new Map(forwardClues.map(clue => [clue.entryId, clue]));
  for (const source of require('../docs/content-review/icelandic-startbank-selection-20261126.json').selection.sourceBlocks) {
    for (const row of require(`../content/source/icelandic-${source}.json`).rows) {
      if (row.exerciseType !== 'vocabulary' || row.level !== 'easy') continue;
      const round = rounds.get(row.entryId);
      const clue = reviewed.get(row.entryId);
      const {hint, vagueHint} = row.hintTranslations.sv;
      assert.equal(round.word, row.displayWord, row.entryId);
      if (clue) {
        assert.equal(clue.word, round.word, row.entryId);
        assert.equal(clue.previous, hint, row.entryId);
        reviewed.delete(row.entryId);
      }
      assert.equal(round.hint, formatHintText(clue?.hint ?? hint, 'sv'), row.entryId);
      assert.equal(round.vagueHint, formatHintText(vagueHint, 'sv'), row.entryId);
    }
  }
  assert.equal(reviewed.size, 0);
});

test('uses the four reviewed pairs and the 21 links only for Swedish answers with Icelandic clues', () => {
  const {resolveBuiltIcelandicOrdinaryLaunch} = loadContent('src/content/icelandicOrdinaryRelease.ts');
  const {createIcelandicOrdinaryRoundPicker} = loadContent('src/content/icelandicOrdinaryRounds.ts');
  const {formatHintText} = loadContent('src/content/hintOrthography.ts');
  const release = prepareIcelandicOrdinaryPublication(bank, draft, approval);
  const launch = resolveBuiltIcelandicOrdinaryLaunch(bank, release);
  const pick = createIcelandicOrdinaryRoundPicker(launch.bank, launch.review, launch.levels, () => 0);
  const collect = (language, clueLanguage, level) => new Map(Array.from(
    {length: pick.countWords(language, level)},
    () => {
      const round = pick(language, clueLanguage, level);
      return [round.entryId, round];
    },
  ));
  const linkedEasy = collect('sv', 'is', 'easy');
  const swedish = new Map([...collect('sv', 'is', 'medium'), ...collect('sv', 'is', 'hard')]);
  const icelandic = new Map(['easy', 'medium', 'hard'].flatMap(level => [...collect('is', 'sv', level)]));
  assert.equal(Object.keys(release.reverseClues).length, 25);
  const baselineClues = Object.fromEntries(reverseClueSources.map(({swedishEntryId}) =>
    [swedishEntryId, release.reverseClues[swedishEntryId]]));
  const baseline = resolveBuiltIcelandicOrdinaryLaunch(bank, {...release, reverseClues: baselineClues});
  const baselinePick = createIcelandicOrdinaryRoundPicker(baseline.bank, baseline.review, baseline.levels);
  assert.equal(linkedEasy.size - baselinePick.countWords('sv', 'easy'), 21);
  for (const level of ['medium', 'hard']) {
    assert.equal(pick.countWords('sv', level), baselinePick.countWords('sv', level));
  }
  for (const [swedishId, answer, icelandicId] of reverseLinks) {
    const peer = draft.catalog.entries.find(entry => entry.entryId === icelandicId);
    const {word, hint, vagueHint} = linkedEasy.get(swedishId);
    assert.equal(word, answer);
    assert.equal(hint, formatHintText(peer.hint, 'is'));
    assert.equal(vagueHint, formatHintText(peer.vagueHint, 'is'));
    assert.equal(icelandic.get(icelandicId).hint, formatHintText(peer.hintTranslations.sv.hint, 'sv'));
    assert.equal(bank.entries.find(entry => entry.entryId === swedishId).hintTranslations?.is, undefined);
  }
  for (const source of reverseClueSources) {
    const {swedishEntryId, icelandicEntryId, answer, hint, vagueHint} = source;
    const reverse = swedish.get(swedishEntryId);
    const originalIcelandic = draft.catalog.entries.find(entry => entry.entryId === icelandicEntryId);
    const forward = icelandic.get(icelandicEntryId);
    assert.equal(reverse.word, answer);
    assert.equal(reverse.hint, formatHintText(hint, 'is'));
    assert.equal(reverse.vagueHint, formatHintText(vagueHint, 'is'));
    assert.equal(forward.hint, formatHintText(originalIcelandic.hintTranslations.sv.hint, 'sv'));
    assert.equal(forward.vagueHint, formatHintText(originalIcelandic.hintTranslations.sv.vagueHint, 'sv'));
    assert.equal(bank.entries.find(entry => entry.entryId === swedishEntryId).hintTranslations?.is, undefined);
  }
  assert.equal(resolveBuiltIcelandicOrdinaryLaunch(bank, {...release, reverseClues: undefined}), undefined);
  assert.equal(resolveBuiltIcelandicOrdinaryLaunch(bank, {
    ...release,
    reverseClues: {...release.reverseClues, unknown: {hint: 'Eitt.', vagueHint: 'Annað.'}},
  }), undefined);
});

test('rejects an approval with the original reverse clue wording or a changed Swedish primary answer', () => {
  const release = prepareIcelandicOrdinaryPublication(bank, draft, approval);
  const {swedishEntryId, icelandicEntryId} = reverseClueSources[0];
  const peer = draft.catalog.entries.find(entry => entry.entryId === icelandicEntryId);
  const stale = icelandicOrdinaryReleaseDigests(bank, draft, {
    ...release.reverseClues,
    [swedishEntryId]: {hint: peer.hint, vagueHint: peer.vagueHint},
  });
  assert.equal(stale.sourceDigest, approval.sourceDigest);
  assert.notEqual(stale.gameplayDigest, approval.gameplayDigest);
  assert.throws(() => prepareIcelandicOrdinaryPublication(bank, draft, {...approval, ...stale}), /does not match/);
  const entries = bank.entries.map(entry => entry.entryId === swedishEntryId
    ? {...entry, acceptedAnswers: ['FARMOR', 'MORMOR']}
    : entry);
  assert.throws(() => prepareIcelandicOrdinaryPublication({...bank, entries}, draft, approval), /Invalid Icelandic reverse clue/);
  const [linkedSwedishId, , linkedIcelandicId] = reverseLinks[0];
  const { [linkedSwedishId]: removed, ...withoutLink } = release.reverseClues;
  const oldLinks = icelandicOrdinaryReleaseDigests(bank, draft, withoutLink);
  assert.notEqual(oldLinks.gameplayDigest, approval.gameplayDigest);
  assert.throws(() => prepareIcelandicOrdinaryPublication(bank, draft, {...approval, ...oldLinks}), /does not match/);
  const relinkedBank = {...bank, entries: bank.entries.map(entry => entry.entryId === linkedSwedishId
    ? {...entry, translationEntryIds: {...entry.translationEntryIds, is: linkedIcelandicId}} : entry)};
  assert.throws(() => prepareIcelandicOrdinaryPublication(relinkedBank, draft, approval), /Invalid Icelandic reverse link/);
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
