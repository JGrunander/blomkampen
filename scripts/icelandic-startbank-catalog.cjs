const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { root, loadTS, validation } = require('./content-tools.cjs');
const { exerciseHint } = loadTS('src/content/exercises.ts');
const { normalizeAnswer } = validation;
const selection = require('../docs/content-review/icelandic-startbank-selection-20261126.json').selection;
const frozenWords = require('../src/content/icelandicOrdinaryStartBankWords.json');

const language = {
  locale: 'is-IS',
  name: 'Íslenska',
  script: 'Latn',
  alphabet: 'AÁBDÐEÉFGHIÍJKLMNOÓPRSTUÚVXYÝÞÆÖ',
};
const categoryLabels = {
  animals: 'Dýr',
  food: 'Matur',
  'legacy-53616b6572': 'Hlutir',
  nature: 'Náttúra',
  'legacy-4b726f7070656e': 'Líkaminn',
  'legacy-48656d6d61': 'Heima',
  'legacy-536b6f6c61': 'Skóli',
  'legacy-48616e646c696e676172': 'Athafnir',
  properties: 'Eiginleikar',
  'legacy-4bc3a46e736c6f72': 'Tilfinningar',
  'legacy-46616d696c6a': 'Fjölskylda',
  'legacy-4b6cc3a4646572': 'Fatnaður',
  'legacy-46c3a472676572': 'Litir',
  'legacy-53706f7274': 'Íþróttir',
  'legacy-59726b656e': 'Starfsgreinar',
};
// Explicitly reviewed meaning matches across different concept IDs. Kept in the
// draft until the Swedish word → Icelandic clue path is approved for release.
const swedishPeerCandidates = [
  ['legacy.sv.0178', 'BÄCK', 'is.ordinary.06.11', 'LÆKUR'],
  ['beginner.sv.20261104.verb.walk', 'GÅ', 'is.ordinary.03.26', 'GANGA'],
  ['beginner.sv.20261104.verb.smile', 'LE', 'is.ordinary.03.28', 'BROSA'],
  ['beginner.sv.20261104.verb.give', 'GE', 'is.ordinary.03.32', 'GEFA'],
  ['beginner.sv.20261104.adjective.big', 'STOR', 'is.ordinary.04.01', 'STÓR'],
  ['beginner.sv.20261104.adjective.long', 'LÅNG', 'is.ordinary.04.03', 'LANGUR'],
  ['beginner.sv.20261104.adjective.short', 'KORT', 'is.ordinary.04.04', 'STUTTUR'],
  ['beginner.sv.20261104.adjective.wide', 'BRED', 'is.ordinary.04.05', 'BREIÐUR'],
  ['beginner.sv.20261104.adjective.thin', 'TUNN', 'is.ordinary.04.07', 'ÞUNNUR'],
  ['beginner.sv.20261104.adjective.light', 'LÄTT', 'is.ordinary.04.08', 'LÉTTUR'],
  ['beginner.sv.20261104.adjective.low', 'LÅG', 'is.ordinary.04.09', 'LÁGUR'],
  ['beginner.sv.20261104.adjective.hot', 'HET', 'is.ordinary.04.13', 'HEITUR'],
  ['beginner.sv.20261104.adjective.cold', 'KALL', 'is.ordinary.04.14', 'KALDUR'],
  ['beginner.sv.20261104.adjective.warm', 'VARM', 'is.ordinary.04.15', 'HLÝR'],
  ['beginner.sv.20261104.adjective.new', 'NY', 'is.ordinary.04.17', 'NÝR'],
  ['beginner.sv.20261104.adjective.wet', 'VÅT', 'is.ordinary.04.20', 'BLAUTUR'],
  ['beginner.sv.20261104.adjective.dry', 'TORR', 'is.ordinary.04.21', 'ÞURR'],
  ['beginner.sv.20261104.adjective.soft', 'MJUK', 'is.ordinary.04.22', 'MJÚKUR'],
  ['beginner.sv.20261104.adjective.hard', 'HÅRD', 'is.ordinary.04.23', 'HARÐUR'],
  ['beginner.sv.20261104.adjective.empty', 'TOM', 'is.ordinary.04.24', 'TÓMUR'],
  ['beginner.sv.20261104.adjective.weak', 'SVAG', 'is.ordinary.04.27', 'VEIKUR'],
];

function buildIcelandicStartBank(bank) {
  const sources = selection.sourceBlocks.map(block => require(
    `${root}/content/source/icelandic-${block}.json`
  ));
  const rows = sources.flatMap(source => source.rows)
    .filter(row => row.exerciseType === 'vocabulary')
    .sort((left, right) => left.entryId.localeCompare(right.entryId));
  const canonical = rows.map(row => JSON.stringify([
    row.entryId, row.conceptId, row.level, row.displayWord, row.partOfSpeech,
    row.grammaticalGender ?? null, row.grammaticalNumber ?? null,
  ])).join('\n');
  assert.equal(createHash('sha256').update(canonical).digest('hex'), selection.sha256);
  assert.deepEqual(rows.map(row => [row.entryId, row.displayWord]), frozenWords);
  for (const key of ['entryId', 'displayWord', 'conceptId']) {
    assert.equal(new Set(rows.map(row => row[key])).size, selection.counts.total, `Duplicate ${key}`);
  }

  const liveEntries = new Map(bank.entries.map(entry => [entry.entryId, entry]));
  const usedCategories = new Set(rows.flatMap(row => row.categoryIds));
  const categories = bank.categories.filter(category => usedCategories.has(category.id)).map(category => ({
    ...category, labels: { ...category.labels, is: categoryLabels[category.id] },
  }));
  assert.equal(categories.length, usedCategories.size);

  const levels = {};
  const counts = { easy: 0, medium: 0, hard: 0, total: 0 };
  const entries = rows.map(row => {
    const { entryId, reusedSupportEvidence: evidence, level, levelReason, ...entry } = row;
    assert(!liveEntries.has(entryId), `Repeated live ID: ${entryId}`);
    assert(['easy', 'medium', 'hard'].includes(level) && levelReason.trim(), entryId);
    assert.deepEqual(entry.acceptedAnswers, [entry.displayWord], entryId);
    const reference = liveEntries.get(evidence.entryId);
    assert.equal(reference?.reviewStatus, 'published', entryId);
    assert.equal(reference.language, evidence.language, entryId);
    assert.equal(reference.displayWord, evidence.answer, entryId);
    assert.equal(reference.conceptId, entry.conceptId, entryId);
    assert.equal(reference.exerciseType, 'vocabulary', entryId);
    assert.equal(reference.partOfSpeech, entry.partOfSpeech, entryId);
    assert.deepEqual(reference.categoryIds, entry.categoryIds, entryId);

    // The Icelandic source records have their own saved clue texts. Preserve them
    // even when a live counterpart has had a later editorial change.
    const { conceptId, displayWord, acceptedAnswers, categoryIds, hint, vagueHint,
      hintTranslations, partOfSpeech, grammaticalGender, grammaticalNumber,
      verbForm, grammaticalCase, adjectiveDegree, adjectiveInflection,
      answerFormInstruction, answerFormInstructions } = entry;
    assert.equal(entry.language, 'is', entryId);
    for (const locale of Object.keys(bank.languageVariants)) {
      const pair = hintTranslations[locale];
      assert(pair?.hint.trim() && pair.vagueHint?.trim() && pair.hint !== pair.vagueHint, `${entryId}/${locale}`);
    }
    counts[level] += 1;
    counts.total += 1;
    levels[entryId] = { word: displayWord, level };
    return {
      entryId, conceptId, language: 'is', categoryIds, displayWord, acceptedAnswers,
      hint, vagueHint, hintTranslations, partOfSpeech, grammaticalGender, grammaticalNumber,
      verbForm, grammaticalCase, adjectiveDegree, adjectiveInflection,
      answerFormInstruction, answerFormInstructions, exerciseType: 'vocabulary',
      inputAlphabetId: 'is', difficulty: level === 'easy' ? 'easy' : 'hard', reviewStatus: 'draft',
    };
  });
  assert.deepEqual(counts, selection.counts);

  const catalog = {
    schemaVersion: 1, packageId: 'icelandic-ordinary-start-bank', status: 'draft',
    languageVariants: { ...bank.languageVariants, is: language }, categories, entries,
  };
  const result = validation.validatePackage(catalog, { allowIcelandicDraft: true });
  assert(result.valid, JSON.stringify(result.issues.slice(0, 25)));
  return { catalog, levels, counts };
}

function auditIcelandicStartBank(bank) {
  const { catalog, counts } = buildIcelandicStartBank(bank);
  assert.equal(validation.validatePackage(catalog, { forPublication: true }).valid, false);
  // Only this in-memory harness exercises the published-peer lookup path.
  const previewEntries = catalog.entries.map(entry => ({ ...entry, reviewStatus: 'published' }));
  const preview = { ...bank, entries: [...bank.entries, ...previewEntries] };
  const peers = new Map(previewEntries.map(entry => [entry.conceptId, entry]));
  const leaks = [];
  function checkPair(entry, locale, expected, direction) {
    const pair = exerciseHint(preview, entry, locale);
    assert.equal(pair?.hint, expected.hint, `${entry.entryId}/${locale}/direct`);
    assert.equal(pair?.vagueHint, expected.vagueHint, `${entry.entryId}/${locale}/vague`);
    assert(pair.hint.trim() && pair.vagueHint.trim() && pair.hint !== pair.vagueHint);
    const answer = entry.acceptedAnswers[0];
    const localeTag = entry.language === 'is' ? language.locale : bank.languageVariants.sv.locale;
    const answerTokens = normalizeAnswer(answer, entry.language, localeTag).match(/[\p{L}\p{M}]+/gu) ?? [];
    for (const field of ['hint', 'vagueHint']) {
      const tokens = normalizeAnswer(pair[field], entry.language, localeTag).match(/[\p{L}\p{M}]+/gu) ?? [];
      if (answerTokens.length && tokens.some((_, i) => answerTokens.every((token, j) => token === tokens[i + j]))) {
        leaks.push({ direction, entryId: entry.entryId, field, answer });
      }
    }
  }
  for (const entry of previewEntries) checkPair(entry, 'sv', entry.hintTranslations.sv, 'is-words-sv-clues');
  const reverse = bank.entries.filter(entry => entry.language === 'sv' && entry.reviewStatus === 'published' &&
    entry.exerciseType === 'vocabulary' && !entry.exerciseKey && peers.has(entry.conceptId));
  const withSwedishPeer = new Set(reverse.map(entry => entry.conceptId));
  for (const entry of reverse) {
    const peer = peers.get(entry.conceptId);
    checkPair(entry, 'is', { hint: peer.hint, vagueHint: peer.vagueHint }, 'sv-words-is-clues');
  }
  const bankById = new Map(bank.entries.map(entry => [entry.entryId, entry]));
  const icelandicById = new Map(previewEntries.map(entry => [entry.entryId, entry]));
  const linkedConcepts = new Set();
  const linkedSwedish = swedishPeerCandidates.map(([svId, svAnswer, isId, isAnswer]) => {
    const entry = bankById.get(svId);
    const peer = icelandicById.get(isId);
    assert.equal(entry?.language, 'sv', svId);
    assert.equal(entry.reviewStatus, 'published', svId);
    assert.equal(entry.exerciseType, 'vocabulary', svId);
    assert(!entry.exerciseKey && !entry.translationEntryIds?.is, svId);
    assert.equal(entry.acceptedAnswers[0], svAnswer, svId);
    assert.equal(peer?.acceptedAnswers[0], isAnswer, isId);
    assert.equal(peer.partOfSpeech, entry.partOfSpeech, svId);
    assert(!withSwedishPeer.has(peer.conceptId) && !linkedConcepts.has(peer.conceptId), isId);
    assert.equal(exerciseHint(preview, entry, 'is'), null, svId);
    const linked = { ...entry, translationEntryIds: { ...entry.translationEntryIds, is: isId } };
    assert.equal(exerciseHint(bank, linked, 'is'), null, svId);
    checkPair(linked, 'is', { hint: peer.hint, vagueHint: peer.vagueHint }, 'sv-words-is-clues-proposed');
    linkedConcepts.add(peer.conceptId);
    return entry;
  });
  const combinedReverse = [...reverse, ...linkedSwedish];
  return {
    counts, categories: catalog.categories.length, forwardPairs: previewEntries.length,
    reversePairs: reverse.length, proposedReverseLinks: linkedSwedish.length,
    reversePairsIncludingProposedLinks: combinedReverse.length,
    reverseUniqueAnswersIncludingProposedLinks: new Set(combinedReverse.map(entry =>
      normalizeAnswer(entry.acceptedAnswers[0], 'sv', bank.languageVariants.sv.locale))).size,
    conceptsWithoutSwedishVocabularyPeer: peers.size - withSwedishPeer.size,
    remainingWithoutSwedishPeerOrProposedLink: previewEntries.filter(entry =>
      !withSwedishPeer.has(entry.conceptId) && !linkedConcepts.has(entry.conceptId)).map(entry => entry.entryId),
    leaks, publishedIcelandicEntries: bank.entries.filter(entry => entry.language === 'is' &&
      entry.reviewStatus === 'published').length,
  };
}

module.exports = { buildIcelandicStartBank, auditIcelandicStartBank };
if (require.main === module) {
  console.log(JSON.stringify(auditIcelandicStartBank(require('../src/content/published.json')), null, 2));
}
