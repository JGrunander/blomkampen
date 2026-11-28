const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {root} = require('./content-tools.cjs');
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
  if (approval === undefined) return {bank};

  const {sourceDigest, gameplayDigest} = icelandicOrdinaryReleaseDigests(bank, draft);
  if (approval?.schemaVersion !== 1 || approval.sourceDigest !== sourceDigest ||
    approval.gameplayDigest !== gameplayDigest) {
    throw new Error('Icelandic ordinary approval does not match the current sources and gameplay bank');
  }

  const reviewedCategories = new Map(draft.catalog.categories.map(category => [category.id, category]));
  const candidate = {
    ...bank,
    languageVariants: {...bank.languageVariants, is: draft.catalog.languageVariants.is},
    categories: bank.categories.map(category => reviewedCategories.get(category.id) ?? category),
    entries: [...bank.entries, ...draft.catalog.entries.map(entry => ({...entry, reviewStatus: 'published'}))],
  };
  const release = {review: approval.review, levels: draft.levels};
  const {resolveIcelandicOrdinaryLaunch} = loadContent('src/content/icelandicOrdinaryRelease.ts');
  const {createIcelandicOrdinaryRoundPicker} = loadContent('src/content/icelandicOrdinaryRounds.ts');
  const launch = resolveIcelandicOrdinaryLaunch(candidate, release);
  const picker = launch && createIcelandicOrdinaryRoundPicker(launch.bank, launch.review, launch.levels);
  if (!picker || ['easy', 'medium', 'hard'].some(level => !picker.hasLevel('sv', level))) {
    throw new Error('Icelandic ordinary release requires complete review and playable rounds in both directions');
  }
  return {bank: candidate, release};
}

module.exports = {readIcelandicOrdinaryApproval, icelandicOrdinaryReleaseDigests, prepareIcelandicOrdinaryPublication};
