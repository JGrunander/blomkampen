const assert = require('node:assert/strict');
const {applyReviewedLinkClues, planIcelandicOrdinaryImport} = require('./plan-icelandic-ordinary-import.cjs');
const {adaptIcelandicOrdinarySourceRows, adaptIcelandicGrammarSource, reviewedHomeDefiniteSource, reviewedHomeFixtureDefiniteSource, reviewedHomeFixturePluralSource, reviewedDoorPartGrammarSources, reviewedShoeRackGrammarSources, reviewedShoeRackSource, reviewedCoatRackGrammarSources, reviewedCoatRackSource, reviewedSchoolTechnologySource, reviewedHomeEntrySource, reviewedHomeFixtureSource, reviewedDoorPartsSource, reviewedHomePluralSource, reviewedPlumAndGarlicSource} = require('./icelandic-ordinary-source-adapter.cjs');
const {compileGrammar} = require('./icelandic-grammar-source-05.cjs');
const naturePlurals = require('../content/source/icelandic-251.json');
const grammarSources = [
  '05', '10', '12', '16', '21',
].map(block => require(`../content/source/icelandic-${block}.json`)).concat(
  require('../content/source/icelandic-food-plurals-grammar-20261203.json'),
  require('../content/source/icelandic-reviewed-plurals-2-20261205.json'),
  require('../content/source/icelandic-orange-plural-20261207.json'),
  {
    ...naturePlurals,
    rows: naturePlurals.rows.filter(row => row.entryId === 'is.grammar.251.06'),
  },
  require('../content/source/icelandic-food-plurals-grammar-20261208.json'),
  reviewedHomePluralSource,
  reviewedHomeDefiniteSource,
  reviewedHomeFixtureDefiniteSource,
  reviewedHomeFixturePluralSource,
  ...reviewedDoorPartGrammarSources,
  ...reviewedShoeRackGrammarSources,
  ...reviewedCoatRackGrammarSources,
);
// These past-tense exercises need a separate review of their inherited clue text.
const deferredVerbExercises = new Set(['is.grammar.16.09', 'is.grammar.16.10', 'is.grammar.16.12']);

const icelandicAlphabet = require('../content/source/icelandic-07.json').alphabet;
const baseLevels = require('../src/content/word-levels.json');
const icelandicPilotExpansion = require('../src/content/word-levels-icelandic-pilot-expansion.json');
const levels = {...baseLevels, is: {...baseLevels.is, ...icelandicPilotExpansion.is}};
const pilotEntryIds = require('../docs/content-review/icelandic-ordinary-pilot-ids.json');
const linkedEntries = require('../docs/content-review/icelandic-ordinary-swedish-links.json');

const selection = {
  entryIds: [...pilotEntryIds, ...linkedEntries.entryIds],
  swedishLinks: linkedEntries.swedishLinks,
};

const sources = ['01', '02', '03', '04', '06', '07', '08', '09', '11', '14', '15', '18', '19', '22'].map(block => {
  const sourcePath = `content/source/icelandic-${block}.json`;
  return {sourcePath, rows: adaptIcelandicOrdinarySourceRows(require('../' + sourcePath).rows)};
}).concat({
  sourcePath: 'content/source/icelandic-food-plurals-parent-20261203.json',
  rows: require('../content/source/icelandic-food-plurals-parent-20261203.json').rows,
}, {
  sourcePath: 'content/source/icelandic-reviewed-vocabulary-29-20261205.json',
  rows: adaptIcelandicOrdinarySourceRows(require('../content/source/icelandic-reviewed-vocabulary-29-20261205.json').rows),
}, {
  sourcePath: 'content/source/icelandic-reviewed-vocabulary-6-20261205.json',
  rows: adaptIcelandicOrdinarySourceRows(require('../content/source/icelandic-reviewed-vocabulary-6-20261205.json').rows),
}, {
  sourcePath: 'content/source/icelandic-250.json',
  rows: adaptIcelandicOrdinarySourceRows(require('../content/source/icelandic-250.json').rows),
}, {
  sourcePath: 'content/source/icelandic-252.json',
  rows: adaptIcelandicOrdinarySourceRows(require('../content/source/icelandic-252.json').rows),
}, reviewedSchoolTechnologySource, reviewedHomeEntrySource, reviewedHomeFixtureSource, reviewedDoorPartsSource, reviewedShoeRackSource, reviewedCoatRackSource, reviewedPlumAndGarlicSource);

const round3 = require('../content/source/clue-review-round3-20261229.json');
function addReviewedSwedishPeerEntries(catalogue) {
  const approvals = new Map(Object.entries(linkedEntries.swedishLinks).map(([sourceId, decision]) => [decision.targetEntryId, {sourceId, decision}]));
  const sourceRows = new Map(sources.flatMap(source => source.rows.map(row => [row.entryId, row])));
  const existing = new Map(catalogue.entries.map(entry => [entry.entryId, entry]));
  for (const entry of linkedEntries.swedishPeerEntries ?? []) {
    const approved = approvals.get(entry.entryId);
    assert(approved, `Missing Swedish peer approval: ${entry.entryId}`);
    const source = sourceRows.get(approved.sourceId);
    assert(source && approved.decision.reviewedClues, `Missing reviewed Icelandic source: ${approved.sourceId}`);
    const row = applyReviewedLinkClues(source, approved.decision);
    assert(row, `Clue review does not match the source: ${approved.sourceId}`);
    assert.equal(entry.conceptId, approved.decision.targetConceptId);
    assert.equal(entry.displayWord, approved.decision.targetPrimaryAnswer);
    assert.deepEqual(entry.acceptedAnswers, [entry.displayWord]);
    assert.equal(entry.grammaticalNumber, row.grammaticalNumber);
    assert.equal(entry.partOfSpeech, row.partOfSpeech);
    assert.deepEqual(Object.keys(row.hintTranslations).sort(), Object.keys(catalogue.languageVariants).sort());
    const {sv, ...hintTranslations} = row.hintTranslations;
    const published = {...entry, ...sv, hintTranslations};
    if (existing.has(entry.entryId)) {
      const current = existing.get(entry.entryId);
      // The build stores a clue once: a translation identical to the clue of a
      // word with the same meaning is left out of this entry.
      const storedOnPeer = Object.fromEntries(Object.entries(hintTranslations).filter(([language, clue]) =>
        !current.hintTranslations?.[language] && catalogue.entries.some(peer => peer.conceptId === entry.conceptId
          && peer.language === language
          // Swedish words show the English clue that was read for the English word itself (28 December 2026).
          && (language === 'en' || peer.hint === clue.hint && peer.vagueHint === clue.vagueHint))));
      // The review of 29 December 2026 may have replaced exactly the clue saved here.
      const read = {...published};
      for (const clue of round3) if (clue.entryId === entry.entryId && read[clue.field] === clue.previous && current[clue.field] === clue.reviewed) read[clue.field] = clue.reviewed;
      assert.deepEqual({...current, hintTranslations: {...storedOnPeer, ...current.hintTranslations}}, read);
      continue;
    }
    const duplicate = catalogue.entries.some(peer => peer.language === 'sv' && peer.exerciseType === 'vocabulary'
      && peer.reviewStatus === 'published' && peer.acceptedAnswers.some(answer => answer.normalize('NFC').toLocaleUpperCase('sv-SE') === entry.displayWord));
    assert(!duplicate, `Swedish vocabulary answer already exists: ${entry.displayWord}`);
    catalogue.entries.push(published);
    existing.set(entry.entryId, published);
  }
}

function buildIcelandicOrdinaryPilot(catalogue) {
  const proposals = planIcelandicOrdinaryImport(catalogue, sources, selection);
  assert.deepEqual(proposals.rejected, []);
  assert.equal(proposals.additions.length, selection.entryIds.length);
  assert.equal(proposals.clueChanges.length, selection.entryIds.length);

  const swedishEntries = new Map(catalogue.entries.map(entry => [entry.entryId, entry]));
  const categories = new Map(catalogue.categories.map(category => [category.id, category]));
  const reverseClues = new Map(proposals.clueChanges.map(change => [change.sourceEntryId, change.after]));
  const vocabularyRows = proposals.additions.map(({after: entry}) => {
    const peer = swedishEntries.get(entry.translationEntryIds.sv);
    assert(peer?.reviewStatus === 'published' && peer.exerciseType === 'vocabulary', entry.entryId);
    assert.deepEqual(levels.is[entry.entryId], {word:entry.displayWord,level:entry.difficulty}, entry.entryId);
    assert.equal(levels.sv[peer.entryId]?.word, peer.acceptedAnswers[0], peer.entryId);
    assert.equal(entry.partOfSpeech, peer.partOfSpeech, entry.entryId);
    assert.equal(entry.acceptedAnswers.length, 1, entry.entryId);
    assert.equal(entry.displayWord, entry.acceptedAnswers[0], entry.entryId);
    const category = categories.get(entry.categoryIds[0]);
    assert(category?.labels.sv, entry.entryId);
    const swedishAnswerClue = reverseClues.get(entry.entryId);
    assert(swedishAnswerClue, entry.entryId);
    return {
      entryId: entry.entryId,
      answer: entry.displayWord,
      swedishId: peer.entryId,
      swedishAnswer: peer.acceptedAnswers[0],
      categoryIds: entry.categoryIds,
      category: category.labels.sv,
      partOfSpeech: entry.partOfSpeech,
      level: entry.difficulty,
      exerciseType: 'vocabulary',
      ...(entry.answerFormInstructions && {answerFormInstructions: entry.answerFormInstructions}),
      ...((swedishAnswerClue.hint !== entry.hint || swedishAnswerClue.vagueHint !== entry.vagueHint) && {swedishAnswerClue}),
      hints: {
        is: {hint: entry.hint, vagueHint: entry.vagueHint},
        sv: entry.hintTranslations.sv,
      },
    };
  });

  const stagedEntries = proposals.additions.map(({after}) => after);
  const stagedIds = new Set(stagedEntries.map(entry => entry.entryId));
  const grammarEntries = grammarSources.flatMap(grammarSource => {
    const runtimeRows = grammarSource.rows.filter(row =>
      stagedIds.has(row.baseEntryId ?? row.sourceEntryId) && !deferredVerbExercises.has(row.entryId));
    const runtimeGrammarSource = {
      ...grammarSource,
      rows: runtimeRows,
      stagedEntries: runtimeRows.length,
      newNativePairs: runtimeRows.length,
      newSupportPairs: runtimeRows.length * (grammarSource.clueLocales.length - 1),
      sourcePairs: runtimeRows.length * grammarSource.clueLocales.length,
    };
    const currentGrammarSource = adaptIcelandicGrammarSource(
      runtimeGrammarSource,
      stagedEntries,
      [...Object.keys(catalogue.languageVariants), 'is'],
    );
    return compileGrammar(currentGrammarSource, {
      entries: stagedEntries,
      clueLocales: currentGrammarSource.clueLocales,
      languageDefinition: {alphabet: icelandicAlphabet},
    }, catalogue).entries;
  });
  assert.equal(grammarEntries.length, 90);
  assert.equal(new Set(grammarEntries.map(entry => entry.entryId)).size, grammarEntries.length);
  const grammarRows = grammarEntries.map(entry => {
    const category = categories.get(entry.categoryIds[0]);
    assert(category?.labels.sv, entry.entryId);
    return {
      entryId: entry.entryId,
      answer: entry.displayWord,
      categoryIds: entry.categoryIds,
      category: category.labels.sv,
      partOfSpeech: entry.partOfSpeech,
      level: entry.difficulty,
      exerciseType: 'grammar-completion',
      hints: {
        is: {hint: entry.hint, vagueHint: entry.vagueHint},
        sv: entry.hintTranslations.sv,
      },
    };
  });
  return [...vocabularyRows, ...grammarRows];
}

module.exports = {addReviewedSwedishPeerEntries, buildIcelandicOrdinaryPilot};
