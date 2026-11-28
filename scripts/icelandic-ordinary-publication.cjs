const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {root, loadTS, validation} = require('./content-tools.cjs');
const loadContent = require('./load-content-module.cjs');
const selectionPath = 'docs/content-review/icelandic-startbank-selection-20261126.json';
const {selection} = require('../' + selectionPath);
const receiptPath = path.join(root, 'content', 'reviews', 'icelandic-ordinary-release.json');
const digest = content => createHash('sha256').update(content).digest('hex');

function readIcelandicOrdinaryApproval() {
  try {
    return JSON.parse(fs.readFileSync(receiptPath, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return undefined;
    throw error;
  }
}

function icelandicOrdinaryReleaseDigests(bank, draft) {
  const files = [selectionPath, ...selection.sourceBlocks.map(block => `content/source/icelandic-${block}.json`)];
  const sourceDigest = digest(JSON.stringify(files.map(file => [file, digest(fs.readFileSync(path.join(root, file)))])));
  const {exerciseHint} = loadContent('src/content/exercises.ts');
  const {wordLevelDecisions} = loadContent('src/utils/wordLevels.ts');
  const icelandic = {entries: draft.catalog.entries.map(entry => ({...entry, reviewStatus: 'published'}))};
  const reverse = [];
  for (const entry of bank.entries) {
    if (entry.language !== 'sv' || entry.inputAlphabetId !== 'sv' || entry.reviewStatus !== 'published' ||
      entry.exerciseType !== 'vocabulary' || entry.exerciseKey) continue;
    const pair = exerciseHint(icelandic, entry, 'is');
    if (pair) reverse.push([entry.entryId, entry.acceptedAnswers, entry.categoryIds, wordLevelDecisions.sv[entry.entryId], pair]);
  }
  return {
    sourceDigest,
    gameplayDigest: digest(JSON.stringify([
      draft.catalog.languageVariants.is, draft.catalog.categories.map(({id, labels}) => [id, labels.is]),
      draft.catalog.entries, draft.levels, reverse,
    ])),
  };
}

function prepareIcelandicOrdinaryPublication(bank, draft, approval) {
  if (approval === undefined) return undefined;

  const {sourceDigest, gameplayDigest} = icelandicOrdinaryReleaseDigests(bank, draft);
  if (approval?.schemaVersion !== 1 || approval.sourceDigest !== sourceDigest ||
    approval.gameplayDigest !== gameplayDigest) {
    throw new Error('Icelandic ordinary approval does not match the current sources and gameplay bank');
  }

  const entries = draft.catalog.entries.map(entry => ({...entry, reviewStatus: 'published'}));
  const languageVariants = {is: draft.catalog.languageVariants.is};
  const reviewedCategories = new Map(draft.catalog.categories.map(category => [category.id, category]));
  const release = {review: approval.review, levels: draft.levels, bank: {languageVariants, entries}};
  const candidate = {
    ...bank,
    languageVariants: {...bank.languageVariants, ...languageVariants},
    categories: bank.categories.map(category => reviewedCategories.get(category.id) ?? category),
    entries: [...bank.entries.filter(entry => entry.reviewStatus === 'published'), ...entries],
  };
  const checked = validation.validatePackage(candidate, {
    forPublication: true,
    approvedIcelandicEntries: Object.keys(draft.levels),
    enabledLanguages: Object.keys(candidate.languageVariants),
    availableInputModes: ['alphabet', 'hanzi-tiles', 'pinyin', 'kana', 'hangul'],
    availableMediaIds: loadTS('src/content/media.ts').availableMediaIds,
  });
  if (!checked.valid) {
    throw new Error(checked.issues.slice(0, 20).map(issue => `${issue.entryId ?? ''}: ${issue.message}`).join('\n'));
  }

  const {resolveBuiltIcelandicOrdinaryLaunch} = loadContent('src/content/icelandicOrdinaryRelease.ts');
  const {createIcelandicOrdinaryRoundPicker} = loadContent('src/content/icelandicOrdinaryRounds.ts');
  const launch = resolveBuiltIcelandicOrdinaryLaunch(bank, release);
  const picker = launch && createIcelandicOrdinaryRoundPicker(launch.bank, launch.review, launch.levels);
  if (!picker || ['easy', 'medium', 'hard'].some(level => !picker.hasLevel('sv', level))) {
    throw new Error('Icelandic ordinary release requires complete review and playable rounds in both directions');
  }
  return release;
}

module.exports = {readIcelandicOrdinaryApproval, icelandicOrdinaryReleaseDigests, prepareIcelandicOrdinaryPublication};
