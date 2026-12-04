const assert = require('node:assert/strict');
const fs = require('node:fs');
const {loadTS} = require('./content-tools.cjs');

const firstBlock = require('../content/source/norwegian-bokmal-01.json');
const secondBlock = require('../content/source/norwegian-bokmal-02.json');
const thirdBlock = require('../content/source/norwegian-bokmal-03.json');
const fourthBlock = require('../content/source/norwegian-bokmal-04.json');
const fifthBlock = require('../content/source/norwegian-bokmal-05.json');
const sixthBlock = require('../content/source/norwegian-bokmal-06.json');
const seventhBlock = require('../content/source/norwegian-bokmal-07.json');
const eighthBlock = require('../content/source/norwegian-bokmal-08.json');
const ninthBlock = require('../content/source/norwegian-bokmal-09.json');
const tenthBlock = require('../content/source/norwegian-bokmal-10.json');
const eleventhBlock = require('../content/source/norwegian-bokmal-11.json');
const twelfthBlock = require('../content/source/norwegian-bokmal-12.json');
const thirteenthBlock = require('../content/source/norwegian-bokmal-13.json');
const fourteenthBlock = require('../content/source/norwegian-bokmal-14.json');
const fifteenthBlock = require('../content/source/norwegian-bokmal-15.json');
const sixteenthBlock = require('../content/source/norwegian-bokmal-16.json');
const seventeenthBlock = require('../content/source/norwegian-bokmal-17.json');
const eighteenthBlock = require('../content/source/norwegian-bokmal-18.json');
const nineteenthBlock = require('../content/source/norwegian-bokmal-19.json');
const twentiethBlock = require('../content/source/norwegian-bokmal-20.json');
const twentyFirstBlock = require('../content/source/norwegian-bokmal-21.json');
const twentySecondBlock = require('../content/source/norwegian-bokmal-22.json');
const twentyThirdBlock = require('../content/source/norwegian-bokmal-23.json');
const twentyFourthBlock = require('../content/source/norwegian-bokmal-24.json');
const twentyFifthBlock = require('../content/source/norwegian-bokmal-25.json');
const twentySixthBlock = require('../content/source/norwegian-bokmal-26.json');
const twentySeventhBlock = require('../content/source/norwegian-bokmal-27.json');
const twentyEighthBlock = require('../content/source/norwegian-bokmal-28.json');
const twentyNinthBlock = require('../content/source/norwegian-bokmal-29.json');
const thirtiethBlock = require('../content/source/norwegian-bokmal-30.json');
const thirtyFirstBlock = require('../content/source/norwegian-bokmal-31.json');
const source = {
  languageVariant: firstBlock.languageVariant,
  categoryLabels: {...firstBlock.categoryLabels, ...secondBlock.categoryLabels, ...thirdBlock.categoryLabels, ...eighthBlock.categoryLabels, ...tenthBlock.categoryLabels, ...fourteenthBlock.categoryLabels, ...fifteenthBlock.categoryLabels, ...sixteenthBlock.categoryLabels, ...seventeenthBlock.categoryLabels, ...twentySecondBlock.categoryLabels, ...twentyThirdBlock.categoryLabels, ...twentyFifthBlock.categoryLabels, ...twentySixthBlock.categoryLabels, ...twentySeventhBlock.categoryLabels, ...twentyEighthBlock.categoryLabels, ...twentyNinthBlock.categoryLabels},
  items: [...firstBlock.items, ...secondBlock.items, ...thirdBlock.items, ...fourthBlock.items, ...fifthBlock.items, ...sixthBlock.items, ...seventhBlock.items, ...eighthBlock.items, ...ninthBlock.items, ...tenthBlock.items, ...eleventhBlock.items, ...twelfthBlock.items, ...thirteenthBlock.items, ...fourteenthBlock.items, ...fifteenthBlock.items, ...sixteenthBlock.items, ...seventeenthBlock.items, ...eighteenthBlock.items, ...nineteenthBlock.items, ...twentiethBlock.items, ...twentyFirstBlock.items, ...twentySecondBlock.items, ...[...twentyThirdBlock.items, ...twentyFourthBlock.items, ...twentyFifthBlock.items].map(item => ({...item, reuseSourceClues: true})), ...twentySixthBlock.items.map(item => ({...item, reuseSourceClues: item.sourceEntryId === 'pop.tv.melodifestivalen.sv'})), ...twentySeventhBlock.items, ...twentyEighthBlock.items.map(item => ({...item, imageQuestion: 'character-image', reuseSourceClues: item.sourceEntryId === 'pop.image.wildkids.sv'})), ...twentyNinthBlock.items.map(item => ({...item, imageQuestion: 'building-image'})), ...thirtiethBlock.items.map(item => ({...item, imageQuestion: 'character-image'})), ...thirtyFirstBlock.items],
};
const {sourceConceptId, targetEntryId, hint, vagueHint} = sixthBlock.riverAlias;
const largeNumberAliases = {
  'math.large.100': 'math.cardinal.100.sv.nb',
  'math.large.1000': 'math.cardinal.1000.sv.nb',
};

const nounAliases = {
  'shared.extra.bookshelf': {entryId: 'legacy.sv.0575.nb', categoryId: 'legacy-53616b6572'},
  'shared.extra.ham': {entryId: 'legacy.sv.0112.nb', categoryId: 'legacy-48c3b6677469646572'},
};

function targetEntryIdFor(item) {
  return item.imageQuestion ? item.sourceEntryId.replace(/\.sv$/, '.nb') : `${item.sourceEntryId}.nb`;
}

function applyNorwegianBokmal(bank) {
  assert.ok(!bank.languageVariants.nb, 'Norwegian Bokmal already exists in the input bank');
  const ids = new Set(bank.entries.map((entry) => entry.entryId));
  const entries = [...bank.entries];
  for (const item of source.items) {
    const original = bank.entries.find((entry) => entry.entryId === item.sourceEntryId);
    assert.ok(original, item.sourceEntryId);
    assert.equal(original.language, 'sv', item.sourceEntryId);
    assert.equal(original.exerciseType, item.imageQuestion ?? 'vocabulary', item.sourceEntryId);
    const entryId = targetEntryIdFor(item);
    assert.ok(!ids.has(entryId), entryId);
    ids.add(entryId);
    const nounAlias = Object.values(nounAliases).find(alias => alias.entryId === entryId);
    const suffixInstructions = item.qualifyCity
      ? twentySeventhBlock.citySuffixInstructions
      : item.sourceEntryId === 'legacy.sv.0144' ? thirtyFirstBlock.treeArticleInstructions : undefined;
    const annotatedHints = suffixInstructions && Object.fromEntries(Object.entries(suffixInstructions).map(([language, instruction]) => {
      const peer = bank.entries.find(candidate => candidate.conceptId === original.conceptId && candidate.language === language && candidate.reviewStatus === 'published');
      assert.ok(peer?.hint && peer.vagueHint, `${entryId} ${language}`);
      return [language, {hint: `${peer.hint} ${instruction}`, vagueHint: `${peer.vagueHint} ${instruction}`}];
    }));
    const portrait = /^pop\.char\.([a-z]+)\.sv$/.exec(item.sourceEntryId)?.[1];
    const sharedPortraitId = thirtiethBlock.sharedPortraits.includes(portrait) ? `pop.character.${portrait}` : undefined;
    const translatedFormatHints = item.directClueTranslations && Object.fromEntries(Object.entries(item.directClueTranslations).map(([language, hint]) => {
      const peer = bank.entries.find(candidate => candidate.conceptId === original.conceptId && candidate.language === language && candidate.reviewStatus === 'published');
      assert.ok(peer?.vagueHint, `${entryId} ${language}`);
      return [language, {hint, vagueHint: peer.vagueHint}];
    }));
    entries.push({
      entryId,
      conceptId: original.conceptId,
      language: 'nb',
      categoryIds: [...original.categoryIds, ...(item.additionalCategoryIds ?? []), ...(nounAlias ? [nounAlias.categoryId] : [])],
      displayWord: item.word,
      acceptedAnswers: [item.word],
      hint: item.hint,
      vagueHint: item.vagueHint,
      ...(item.reuseSourceClues && {hintTranslations: original.hintTranslations}),
      ...(annotatedHints && {hintTranslations: annotatedHints}),
      ...(translatedFormatHints && {hintTranslations: translatedFormatHints}),
      difficulty: item.level === 'easy' ? 'easy' : 'hard',
      exerciseType: original.exerciseType,
      ...(item.imageQuestion && {requiredMediaId: original.requiredMediaId}),
      ...(sharedPortraitId && {requiredMediaId: sharedPortraitId}),
      reviewStatus: 'published',
      inputAlphabetId: 'nb',
      partOfSpeech: original.partOfSpeech,
      partOfSpeechReviewed: true,
      ...(original.geoEntityId && {geoEntityId: original.geoEntityId}),
      learningGoals: [...(original.learningGoals ?? [])],
      ...(!item.imageQuestion && {translationEntryIds: {sv: original.entryId}}),
      reviewNote: 'Norwegian Bokmal core vocabulary reviewed individually and linked by explicit meaning; AI editorial review, not independent native-speaker certification.',
    });
  }
  const categories = bank.categories.map((category) => source.categoryLabels[category.id]
    ? {...category, labels: {...category.labels, nb: source.categoryLabels[category.id]}}
    : category);
  return require('./norwegian-bokmal-32.cjs').applyNativeGrammar({
    ...bank,
    languageVariants: {...bank.languageVariants, nb: source.languageVariant},
    categories,
    entries: entries.map(entry => {
      const aliasTarget = largeNumberAliases[entry.conceptId] ?? nounAliases[entry.conceptId]?.entryId;
      if (aliasTarget && entry.reviewStatus === 'published' && entry.exerciseType === 'vocabulary' && !entry.exerciseKey) {
        return {...entry, translationEntryIds: {...entry.translationEntryIds, nb: aliasTarget}};
      }
      if (nounAliases[entry.conceptId] && entry.reviewStatus === 'published' && !entry.exerciseKey) {
        const target = entries.find(candidate => candidate.entryId === aliasTarget);
        return {...entry, hintTranslations: {...entry.hintTranslations, nb: {hint: target.hint, vagueHint: target.vagueHint}}};
      }
      if (entry.conceptId !== sourceConceptId || entry.reviewStatus !== 'published' || entry.exerciseKey) return entry;
      return {
        ...entry,
        hintTranslations: {...entry.hintTranslations, nb: {hint, vagueHint}},
        ...(entry.exerciseType === 'vocabulary' && {
          translationEntryIds: {...entry.translationEntryIds, nb: targetEntryId},
        }),
      };
    }),
  });
}

if (require.main === module) {
  const bank = JSON.parse(fs.readFileSync('src/content/published.json'));
  const levels = JSON.parse(fs.readFileSync('src/content/word-levels-norwegian-continuation.json')).nb;
  const {exerciseHint, equivalentEntry} = loadTS('src/content/exercises.ts');
  const languages = Object.keys(bank.languageVariants).filter(language=>language!=='da');
  assert.deepEqual(languages.slice(-2), ['fi', 'nb']);
  const entries = bank.entries.filter((entry) => entry.language === 'nb');
  assert.equal(entries.length, 1160);
  const ordinary = entries.filter(entry => !['grammar-completion','nursery-lyric'].includes(entry.exerciseType));
  assert.equal(new Set(ordinary.map((entry) => entry.acceptedAnswers[0])).size, ordinary.length);
  assert.equal(new Set(entries.map((entry) => entry.conceptId)).size, entries.length);
  const distribution = {easy: 0, medium: 0, hard: 0};
  let clueLookups = 0;
  let equivalentLookups = 0;
  for (const originalItem of source.items) {
    const spelling=require('../content/source/norwegian-bokmal-84.json').entries.find(row=>row.entryId===targetEntryIdFor(originalItem));
    const item=spelling?{...originalItem,word:spelling.word}:originalItem.sourceEntryId==='shared.expression.high-school.sv'?{...originalItem,word:'VIDEREGÅENDE SKOLE'}:originalItem.sourceEntryId==='pop.image.maskedsinger.sv'?{...originalItem,word:'MASKORAMA'}:originalItem;
    const entry = entries.find((candidate) => candidate.entryId === targetEntryIdFor(item));
    assert.ok(entry, item.sourceEntryId);
    assert.deepEqual(entry.acceptedAnswers, [item.word]);
    if (item.separateLevel) {
      assert.equal(levels[entry.entryId], undefined);
      assert.deepEqual(entry.categoryIds, ['legacy-426162626c61726e61']);
      assert.equal(entry.difficulty, 'easy');
    } else {
      assert.deepEqual(levels[entry.entryId], {word: item.word, level: item.level});
      distribution[item.level]++;
    }
    assert.equal(entry.inputAlphabetId, 'nb');
    assert.ok(entry.hint.trim() && entry.vagueHint.trim() && entry.hint !== entry.vagueHint);
    for (const language of languages) {
      const pair = exerciseHint(bank, entry, language);
      assert.ok(pair?.hint?.trim() && pair.vagueHint?.trim(), `${entry.entryId} ${language}`);
      assert.notEqual(pair.hint.trim(), pair.vagueHint.trim(), `${entry.entryId} ${language}`);
      if (item.qualifyCity && language !== 'nb') {
        const instruction = twentySeventhBlock.citySuffixInstructions[language];
        assert.ok(pair.hint.endsWith(instruction) && pair.vagueHint.endsWith(instruction));
      }
      if (item.sourceEntryId === 'legacy.sv.0144' && language !== 'nb') {
        const instruction = thirtyFirstBlock.treeArticleInstructions[language];
        assert.ok(pair.hint.endsWith(instruction) && pair.vagueHint.endsWith(instruction));
      }
      clueLookups++;
    }
    for (const peer of bank.entries.filter((candidate) =>
      candidate.conceptId === entry.conceptId && candidate.language !== 'nb' && candidate.reviewStatus === 'published')) {
      assert.equal(equivalentEntry(bank, peer, 'nb')?.entryId, entry.entryId, peer.entryId);
      equivalentLookups++;
    }
  }
  assert.deepEqual(distribution, {easy: 504, medium: 359, hard: 171});
  assert.equal(clueLookups, 11440);
  assert.equal(equivalentLookups, 9409);
  let sharedPortraitLookups = 0;
  for (const portrait of thirtiethBlock.sharedPortraits) {
    const target = entries.find(entry => entry.entryId === `pop.char.${portrait}.sv.nb`);
    assert.equal(target?.requiredMediaId, `pop.character.${portrait}`);
    const peers = bank.entries.filter(entry => entry.conceptId === `pop.image.${portrait}` && entry.reviewStatus === 'published');
    assert.equal(peers.length, 10);
    for (const peer of peers) {
      assert.equal(equivalentEntry(bank, peer, 'nb')?.entryId, target.entryId, peer.entryId);
      const pair = exerciseHint(bank, peer, 'nb');
      assert.equal(pair?.hint, target.hint, peer.entryId);
      assert.equal(pair?.vagueHint, target.vagueHint, peer.entryId);
      sharedPortraitLookups++;
    }
  }
  assert.equal(sharedPortraitLookups, 90);
  console.log({sharedPortraitLookups});
  let largeNumberAliasLookups = 0;
  for (const [conceptId, targetId] of Object.entries(largeNumberAliases)) {
    const target = entries.find(entry => entry.entryId === targetId);
    assert.deepEqual(target.categoryIds, ['math-cardinals', 'math-large']);
    const peers = bank.entries.filter(entry => entry.conceptId === conceptId && entry.exerciseType === 'vocabulary' && entry.reviewStatus === 'published');
    assert.ok(peers.some(entry => entry.language === 'sv'));
    for (const peer of peers) {
      assert.equal(equivalentEntry(bank, peer, 'nb')?.entryId, targetId, peer.entryId);
      const pair = exerciseHint(bank, peer, 'nb');
      assert.equal(pair?.hint, target.hint, peer.entryId);
      assert.equal(pair?.vagueHint, target.vagueHint, peer.entryId);
      largeNumberAliasLookups++;
    }
  }
  let nounAliasLookups = 0;
  let nounAliasEquivalentLookups = 0;
  for (const [conceptId, {entryId, categoryId}] of Object.entries(nounAliases)) {
    const target = entries.find(entry => entry.entryId === entryId);
    assert.ok(target?.categoryIds.includes(categoryId), entryId);
    const peers = bank.entries.filter(entry => entry.conceptId === conceptId && entry.reviewStatus === 'published');
    assert.equal(peers.length, 9, conceptId);
    for (const peer of peers) {
      if (peer.exerciseType === 'vocabulary') {
        assert.equal(equivalentEntry(bank, peer, 'nb')?.entryId, entryId, peer.entryId);
        nounAliasEquivalentLookups++;
      }
      const pair = exerciseHint(bank, peer, 'nb');
      assert.equal(pair?.hint, target.hint, peer.entryId);
      assert.equal(pair?.vagueHint, target.vagueHint, peer.entryId);
      nounAliasLookups++;
    }
  }
  console.log({largeNumberAliasLookups, nounAliasLookups, nounAliasEquivalentLookups});
  const riverPeers = bank.entries.filter(entry => entry.conceptId === sourceConceptId && entry.reviewStatus === 'published');
  assert.equal(riverPeers.length, 10);
  for (const entry of riverPeers) {
    assert.deepEqual(exerciseHint(bank, entry, 'nb'), {hint, vagueHint}, entry.entryId);
    if (entry.exerciseType === 'vocabulary') {
      assert.equal(equivalentEntry(bank, entry, 'nb')?.entryId, targetEntryId, entry.entryId);
    }
  }
  assert.equal(riverPeers.filter(entry => entry.exerciseType === 'vocabulary').length, 7);
  for (const [categoryId, label] of Object.entries(source.categoryLabels)) {
    assert.equal(bank.categories.find((category) => category.id === categoryId)?.labels.nb, label, categoryId);
  }
  console.log({
    norwegianBokmalEntries: entries.length,
    categories: new Set(entries.flatMap(entry => entry.categoryIds)).size,
    distribution,
    clueLanguages: languages.length,
    clueLookups,
    riverAliasClueLookups: riverPeers.length,
    explicitEquivalentLookups: equivalentLookups,
  });
}

module.exports = {applyNorwegianBokmal};
