const assert = require('node:assert/strict');
const test = require('node:test');
const load = require('./load-content-module.cjs');
const { applyReviewedLinkClues, planIcelandicOrdinaryImport } = require('./plan-icelandic-ordinary-import.cjs');
const { adaptIcelandicOrdinarySourceRows, adaptLegacyNounPluralSource, adaptIcelandicGrammarSource, reviewedHomeDefiniteSource, reviewedHomeFixtureDefiniteSource, reviewedHomeFixturePluralSource, reviewedDoorPartGrammarSources, reviewedShoeRackGrammarSources, reviewedShoeRackSource, reviewedCoatRackGrammarSources, reviewedCoatRackSource, reviewedHallStorageGrammarSources, reviewedHallStorageSources, nounNominativeSingularInstructions, reviewedSchoolTechnologySource, reviewedHomeEntrySource, reviewedHomeFixtureSource, reviewedDoorPartsSource, reviewedHomePluralSource, reviewedPlumAndGarlicSource } = require('./icelandic-ordinary-source-adapter.cjs');
const pilotEntryIds = require('../docs/content-review/icelandic-ordinary-pilot-ids.json');
const linkedEntries = require('../docs/content-review/icelandic-ordinary-swedish-links.json');
const selection = {
  entryIds: [...pilotEntryIds, ...linkedEntries.entryIds],
  swedishLinks: linkedEntries.swedishLinks,
};
const catalogue = require('../src/content/published.json');
const baseLevels = require('../src/content/word-levels.json');
const icelandicPilotExpansion = require('../src/content/word-levels-icelandic-pilot-expansion.json');
const levels = {...baseLevels, is: {...baseLevels.is, ...icelandicPilotExpansion.is}};
const { equivalentEntry, exerciseHint } = load('src/content/exercises.ts');
const { gameplayWordLevel } = load('src/utils/wordLevels.ts');
const grammarSources = [
  '05', '10', '12', '16', '21',
].map(block => require(`../content/source/icelandic-${block}.json`)).concat(
  require('../content/source/icelandic-food-plurals-grammar-20261203.json'),
  require('../content/source/icelandic-reviewed-plurals-2-20261205.json'),
  require('../content/source/icelandic-orange-plural-20261207.json'),
);

const sources = [
  { sourcePath: 'content/source/icelandic-01.json', rows: require('../content/source/icelandic-01.json').rows },
  { sourcePath: 'content/source/icelandic-02.json', rows: require('../content/source/icelandic-02.json').rows },
  { sourcePath: 'content/source/icelandic-03.json', rows: require('../content/source/icelandic-03.json').rows },
  { sourcePath: 'content/source/icelandic-04.json', rows: require('../content/source/icelandic-04.json').rows },
  { sourcePath: 'content/source/icelandic-06.json', rows: require('../content/source/icelandic-06.json').rows },
  { sourcePath: 'content/source/icelandic-07.json', rows: require('../content/source/icelandic-07.json').rows },
  { sourcePath: 'content/source/icelandic-08.json', rows: require('../content/source/icelandic-08.json').rows },
  { sourcePath: 'content/source/icelandic-09.json', rows: require('../content/source/icelandic-09.json').rows },
  { sourcePath: 'content/source/icelandic-11.json', rows: require('../content/source/icelandic-11.json').rows },
  { sourcePath: 'content/source/icelandic-14.json', rows: require('../content/source/icelandic-14.json').rows },
  { sourcePath: 'content/source/icelandic-15.json', rows: require('../content/source/icelandic-15.json').rows },
  { sourcePath: 'content/source/icelandic-18.json', rows: require('../content/source/icelandic-18.json').rows },
  { sourcePath: 'content/source/icelandic-19.json', rows: require('../content/source/icelandic-19.json').rows },
  { sourcePath: 'content/source/icelandic-22.json', rows: require('../content/source/icelandic-22.json').rows },
  { sourcePath: 'content/source/icelandic-food-plurals-parent-20261203.json', rows: require('../content/source/icelandic-food-plurals-parent-20261203.json').rows },
  { sourcePath: 'content/source/icelandic-reviewed-vocabulary-29-20261205.json', rows: adaptIcelandicOrdinarySourceRows(require('../content/source/icelandic-reviewed-vocabulary-29-20261205.json').rows) },
  { sourcePath: 'content/source/icelandic-reviewed-vocabulary-6-20261205.json', rows: adaptIcelandicOrdinarySourceRows(require('../content/source/icelandic-reviewed-vocabulary-6-20261205.json').rows) },
  { sourcePath: 'content/source/icelandic-250.json', rows: adaptIcelandicOrdinarySourceRows(require('../content/source/icelandic-250.json').rows) },
  { sourcePath: 'content/source/icelandic-252.json', rows: adaptIcelandicOrdinarySourceRows(require('../content/source/icelandic-252.json').rows) },
  reviewedSchoolTechnologySource,
  reviewedHomeEntrySource,
  reviewedHomeFixtureSource,
  reviewedDoorPartsSource,
  reviewedShoeRackSource,
  reviewedCoatRackSource,
  ...reviewedHallStorageSources,
  reviewedPlumAndGarlicSource,
];
const swedishIds = [
  'legacy.sv.0011', 'legacy.sv.0007', 'legacy.sv.0087', 'legacy.sv.0095',
  'legacy.sv.0183', 'legacy.sv.0142', 'legacy.sv.0233', 'legacy.sv.0232',
  'legacy.sv.0185', 'legacy.sv.0188', 'legacy.sv.0088', 'legacy.sv.0195',
  'legacy.sv.0209', 'legacy.sv.0153', 'legacy.sv.0241', 'legacy.sv.0494',
  'legacy.sv.0100', 'legacy.sv.0010', 'legacy.sv.0019', 'legacy.sv.0021',
  'legacy.sv.0035', 'legacy.sv.0154', 'legacy.sv.0149', 'legacy.sv.0297',
  'legacy.sv.0298', 'legacy.sv.0104', 'legacy.sv.0105', 'legacy.sv.0111',
  'legacy.sv.0113', 'legacy.sv.0343', 'legacy.sv.0347', 'legacy.sv.0348',
  'legacy.sv.0350', 'legacy.sv.0352', 'legacy.sv.0353', 'legacy.sv.0161',
  'legacy.sv.0248', 'shared.extra.grandmother.sv', 'shared.extra.grandfather.sv',
  'legacy.sv.0062', 'legacy.sv.0098', 'legacy.sv.0109', 'legacy.sv.0218',
  'legacy.sv.0568', 'legacy.sv.0569', 'legacy.sv.0574', 'legacy.sv.0009',
  'legacy.sv.0020', 'legacy.sv.0032',
  'legacy.sv.0000', 'legacy.sv.0001', 'legacy.sv.0002', 'legacy.sv.0003',
  'legacy.sv.0008', 'legacy.sv.0005', 'legacy.sv.0006', 'legacy.sv.0004',
  'legacy.sv.0110', 'legacy.sv.0143', 'legacy.sv.0144', 'legacy.sv.0157',
  'legacy.sv.0151', 'legacy.sv.0148', 'legacy.sv.0145', 'legacy.sv.0146',
  'legacy.sv.0092', 'legacy.sv.0094', 'legacy.sv.0242', 'legacy.sv.0230',
  'legacy.sv.0231', 'legacy.sv.0229', 'legacy.sv.0238', 'legacy.sv.0239',
  'legacy.sv.0227', 'legacy.sv.0228', 'legacy.sv.0187', 'legacy.sv.0566',
  'legacy.sv.0186', 'legacy.sv.0184', 'legacy.sv.0189', 'legacy.sv.0190',
  'legacy.sv.0262', 'legacy.sv.0202', 'legacy.sv.0204', 'legacy.sv.0212',
  'legacy.sv.0093', 'legacy.sv.0101', 'legacy.sv.0118', 'legacy.sv.0117',
  'legacy.sv.0200', 'legacy.sv.0192', 'legacy.sv.0193', 'legacy.sv.0194',
  'legacy.sv.0207', 'legacy.sv.0182', 'legacy.sv.0205', 'legacy.sv.0206',
  'legacy.sv.0191', 'legacy.sv.0197', 'legacy.sv.0198', 'legacy.sv.0203',
  'legacy.sv.0210', 'legacy.sv.0211', 'legacy.sv.0213',
  'legacy.sv.0155', 'legacy.sv.0152', 'legacy.sv.0150', 'legacy.sv.0180',
  'legacy.sv.0179', 'legacy.sv.0177', 'legacy.sv.0147', 'legacy.sv.0243',
  'legacy.sv.0234', 'legacy.sv.0235', 'legacy.sv.0237', 'legacy.sv.0256',
  'legacy.sv.0240', 'legacy.sv.0247', 'legacy.sv.0156', 'legacy.sv.0162',
  'legacy.sv.0159', 'legacy.sv.0246', 'legacy.sv.0244', 'legacy.sv.0245',
  'legacy.sv.0249', 'legacy.sv.0250', 'legacy.sv.0251', 'legacy.sv.0252',
  'legacy.sv.0253', 'legacy.sv.0301', 'legacy.sv.0302', 'legacy.sv.0303',
  'shared.extra.greatgrandmother.sv', 'shared.extra.greatgrandfather.sv',
  'legacy.sv.0313', 'legacy.sv.0314', 'legacy.sv.0315', 'legacy.sv.0491',
  'legacy.sv.0492', 'legacy.sv.0493', 'legacy.sv.0496', 'legacy.sv.0497',
  'legacy.sv.0498', 'legacy.sv.0499', 'legacy.sv.0500', 'legacy.sv.0501',
  'legacy.sv.0502',
  'legacy.sv.0099',
  'legacy.sv.0103',
  'legacy.sv.0106',
  'legacy.sv.0108',
  'legacy.sv.0112',
  'legacy.sv.0114',
  'legacy.sv.0120',
  'legacy.sv.0141',
  'legacy.sv.0217',
  'legacy.sv.0567',
  'legacy.sv.0570',
  'legacy.sv.0571',
  'legacy.sv.0561',
  'legacy.sv.0562',
  'legacy.sv.0563',
  'legacy.sv.0564',
  'legacy.sv.0565',
  'legacy.sv.0573',
  'legacy.sv.0575',
  'subject.home.garage.sv',
  'shared.extra.bathtub.sv',
  'legacy.sv.0012',
  'legacy.sv.0013',
  'legacy.sv.0014',
  'legacy.sv.0015',
  'legacy.sv.0016',
  'legacy.sv.0017',
  'legacy.sv.0018',
  'legacy.sv.0022',
  'legacy.sv.0023',
  'legacy.sv.0025',
  'legacy.sv.0026',
  'legacy.sv.0030',
  'legacy.sv.0031',
  'legacy.sv.0033',
  'legacy.sv.0034',
  'legacy.sv.0036',
  'legacy.sv.0037',
  'legacy.sv.0038',
  'legacy.sv.0039',
  'legacy.sv.0040',
  'legacy.sv.0041',
  'legacy.sv.0042',
  'legacy.sv.0043',
  'legacy.sv.0044',
  'legacy.sv.0045',
  'legacy.sv.0060', 'legacy.sv.0061', 'legacy.sv.0063', 'legacy.sv.0064',
  'legacy.sv.0065', 'legacy.sv.0066', 'legacy.sv.0067', 'legacy.sv.0068',
  'legacy.sv.0069', 'legacy.sv.0070', 'legacy.sv.0072', 'legacy.sv.0073',
  'legacy.sv.0543', 'legacy.sv.0544', 'legacy.sv.0546', 'legacy.sv.0074',
  'legacy.sv.0545', 'legacy.sv.0547', 'legacy.sv.0550', 'legacy.sv.0551',
  'legacy.sv.0552', 'legacy.sv.0553', 'legacy.sv.0557',
  'legacy.sv.0158',
  'legacy.sv.0164',
  'legacy.sv.0165',
  'legacy.sv.0172',
  'legacy.sv.0275',
  'legacy.sv.0465',
  'legacy.sv.0472',
  'legacy.sv.0519',
  'legacy.sv.0520',
  'legacy.sv.0527',
  'legacy.sv.0091',
  'legacy.sv.0096',
  'legacy.sv.0097',
  'legacy.sv.0102',
  'legacy.sv.0119',
  'legacy.sv.0130',
  'legacy.sv.0289',
  'legacy.sv.0254',
  'legacy.sv.0257',
  'legacy.sv.0258',
  'legacy.sv.0259',
  'legacy.sv.0508',
  'legacy.sv.0510',
  'legacy.sv.0222',
  'legacy.sv.0224',
  'shared.extra.lighthouse.sv',
  ...linkedEntries.entryIds.map(id => linkedEntries.swedishLinks[id].targetEntryId),
];

test('the 477 Icelandic vocabulary IDs retain their Swedish peers, levels and both clue directions', () => {
  const proposal = planIcelandicOrdinaryImport(catalogue, sources, selection);
  assert.deepEqual(proposal.rejected, []);
  const added = new Map(proposal.additions.map(({ entryId, after }) => [entryId, after]));
  const baseline = new Map(catalogue.entries.map(entry => [entry.entryId, entry]));
  const pilot = selection.entryIds.map(id => added.get(id) ?? baseline.get(id));
  assert.deepEqual(pilot.map(entry => entry.entryId), selection.entryIds);
  assert.deepEqual(pilot.map(entry => entry.translationEntryIds.sv), swedishIds);
  assert.ok(proposal.additions.every(({ after }) => after.reviewStatus === 'draft'));
  assert.deepEqual(pilot.map(entry => entry.difficulty), selection.entryIds.map(id => levels.is[id].level));

  const changes = new Map(proposal.clueChanges.map(({ entryId, after }) => [entryId, after]));
  const linkChanges = new Map(proposal.translationLinkChanges.map(({ entryId, after }) => [entryId, after]));
  const applied = {
    ...catalogue,
    entries: [...catalogue.entries, ...added.values()].map(entry => ({
      ...entry,
      ...(changes.has(entry.entryId) && {hintTranslations: {...entry.hintTranslations, is: changes.get(entry.entryId)}}),
      ...(linkChanges.has(entry.entryId) && {translationEntryIds: {...entry.translationEntryIds, is: linkChanges.get(entry.entryId)}}),
    })),
  };
  const repeat = planIcelandicOrdinaryImport(applied, [...sources].reverse(), {
    ...selection,
    entryIds: [...selection.entryIds].reverse(),
  });
  assert.deepEqual(repeat.rejected, []);
  assert.deepEqual(repeat.additions, []);
  assert.deepEqual(repeat.clueChanges, []);
  assert.deepEqual(repeat.unchanged, [...selection.entryIds].sort());

  // Only the in-memory lookup fixture marks the Icelandic entries as published.
  const lookup = {
    ...applied,
    entries: applied.entries.map(entry => selection.entryIds.includes(entry.entryId)
      ? { ...entry, reviewStatus: 'published' }
      : entry),
  };
  const lookupById = new Map(lookup.entries.map(entry => [entry.entryId, entry]));
  const sourceById = new Map(sources.flatMap(source => source.rows).map(row => [row.entryId, row]));
  const apple = sourceById.get('is.ordinary.01.11');
  assert.doesNotMatch(apple.hint, /\bepl[ai]/iu, 'EPLI must not be revealed by its inflected stem');
  for (const [index, id] of selection.entryIds.entries()) {
    const source = applyReviewedLinkClues(sourceById.get(id), linkedEntries.swedishLinks[id]);
    const icelandic = lookupById.get(id);
    const swedish = lookupById.get(swedishIds[index]);
    assert.deepEqual(icelandic.acceptedAnswers, source.acceptedAnswers, id);
    assert.equal(swedish.conceptId, linkedEntries.swedishLinks[id]?.targetConceptId ?? source.conceptId, id);
    assert.equal(equivalentEntry(lookup, icelandic, 'sv')?.entryId, swedish.entryId, id);
    assert.equal(equivalentEntry(lookup, swedish, 'is')?.entryId, id);
    const instruction = source.answerFormInstructions?.sv;
    assert.deepEqual(exerciseHint(lookup, icelandic, 'sv'), instruction ? {
      hint: `${source.hintTranslations.sv.hint}\n${instruction}`,
      vagueHint: `${source.hintTranslations.sv.vagueHint}\n${instruction}`,
    } : source.hintTranslations.sv, id);
    const reverse = source.swedishAnswerClue ?? source;
    assert.deepEqual(exerciseHint(lookup, swedish, 'is'), {hint: reverse.hint, vagueHint: reverse.vagueHint}, id);
  }
});

test('the reviewed Swedish pairing decisions prepare both clue directions on the current catalogue', () => {
  const links = require('../docs/content-review/icelandic-ordinary-swedish-links.json');
  const linkSources = ['02', '03', '04', '06', '07', '14', '15', '18', '19', '22'].map(block => ({
    sourcePath: `content/source/icelandic-${block}.json`,
    rows: adaptIcelandicOrdinarySourceRows(require(`../content/source/icelandic-${block}.json`).rows),
  })).concat({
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
  }, reviewedSchoolTechnologySource, reviewedHomeEntrySource, reviewedHomeFixtureSource, reviewedDoorPartsSource, reviewedShoeRackSource, reviewedCoatRackSource, ...reviewedHallStorageSources, reviewedPlumAndGarlicSource);
  const sourceById = new Map(linkSources.flatMap(source => source.rows).map(row => [row.entryId, row]));
  const proposal = planIcelandicOrdinaryImport(catalogue, linkSources, links);
  assert.deepEqual(proposal.rejected, []);
  assert.equal(proposal.additions.length, links.entryIds.length);
  assert.equal(proposal.clueChanges.length, links.entryIds.length);
  assert.equal(proposal.translationLinkChanges.length, links.entryIds.length);
  const forms = new Map(proposal.pendingAnswerForms.map(form => [form.entryId, form]));
  // The four reviewed action verbs join the previous 78 answer-form decisions.
  assert.equal(forms.size, 84);
  for (const id of ['is.ordinary.305.01', 'is.ordinary.307.01']) {
    assert.equal(forms.get(id).fields.grammaticalCase, 'nominative', id);
  }
  for (const id of ['is.ordinary.03.27', 'is.ordinary.03.29', 'is.ordinary.03.30', 'is.ordinary.03.31']) {
    assert.equal(forms.get(id).fields.verbForm, 'infinitive', id);
  }
  assert.equal(forms.get('is.ordinary.03.21').fields.verbForm, 'infinitive');
  assert.equal(forms.get('is.ordinary.03.26').fields.verbForm, 'infinitive');
  assert.equal(forms.get('is.ordinary.03.02').fields.verbForm, 'infinitive');
  assert.deepEqual({
    grammaticalCase: forms.get('is.ordinary.04.30').fields.grammaticalCase,
    adjectiveDegree: forms.get('is.ordinary.04.30').fields.adjectiveDegree,
    adjectiveInflection: forms.get('is.ordinary.04.30').fields.adjectiveInflection,
  }, {
    grammaticalCase: 'nominative',
    adjectiveDegree: 'positive',
    adjectiveInflection: 'strong',
  });
  const weak = sourceById.get('is.ordinary.04.27');
  assert.equal(weak.displayWord, 'VEIKUR');
  assert.equal(weak.level, 'medium');
  assert.doesNotMatch(weak.vagueHint, /\bveik/iu);
  assert.deepEqual(forms.get(weak.entryId).fields, {
    grammaticalCase: 'nominative',
    adjectiveDegree: 'positive',
    adjectiveInflection: 'strong',
    answerFormInstruction: weak.answerFormInstruction,
    answerFormInstructions: weak.answerFormInstructions,
  });

  const additions = new Map(proposal.additions.map(({ entryId, after }) => [entryId, after]));
  const reverseClues = new Map(proposal.clueChanges.map(({ entryId, after }) => [entryId, after]));
  const reverseLinks = new Map(proposal.translationLinkChanges.map(({ entryId, after }) => [entryId, after]));
  const lookup = {
    ...catalogue,
    entries: [
      ...catalogue.entries.map(entry => reverseLinks.has(entry.entryId) ? {
        ...entry,
        hintTranslations: { ...entry.hintTranslations, is: reverseClues.get(entry.entryId) },
        translationEntryIds: { ...entry.translationEntryIds, is: reverseLinks.get(entry.entryId) },
      } : entry),
      // Publication status is simulated only in the lookup fixture.
      ...[...additions.values()].map(entry => ({ ...entry, reviewStatus: 'published' })),
    ],
  };
  const lookupById = new Map(lookup.entries.map(entry => [entry.entryId, entry]));
  const originalById = new Map(catalogue.entries.map(entry => [entry.entryId, entry]));
  for (const id of links.entryIds) {
    const source = applyReviewedLinkClues(sourceById.get(id), links.swedishLinks[id]);
    const draft = additions.get(id);
    const answer = lookupById.get(id);
    const peer = lookupById.get(links.swedishLinks[id].targetEntryId);
    assert.equal(draft.reviewStatus, 'draft', id);
    assert.deepEqual(answer.acceptedAnswers, source.acceptedAnswers, id);
    assert.deepEqual(answer.categoryIds, source.categoryIds, id);
    assert.equal(answer.difficulty, source.level, id);
    assert.equal(answer.partOfSpeech, peer.partOfSpeech, id);
    assert.equal(answer.grammaticalGender, source.grammaticalGender, id);
    assert.equal(answer.grammaticalNumber, source.grammaticalNumber, id);
    assert.deepEqual(answer.answerFormInstructions, source.answerFormInstructions, id);
    assert.equal(answer.conceptId, source.conceptId, id);
    if (source.conceptId !== links.swedishLinks[id].targetConceptId) {
      assert.notEqual(answer.conceptId, peer.conceptId, id);
    }
    const { is, ...previousLinks } = peer.translationEntryIds;
    assert.equal(is, id);
    assert.deepEqual(previousLinks, originalById.get(peer.entryId).translationEntryIds ?? {}, id);
    assert.equal(equivalentEntry(lookup, answer, 'sv')?.entryId, peer.entryId, id);
    assert.equal(equivalentEntry(lookup, peer, 'is')?.entryId, answer.entryId, id);
    for (const [language, pair] of Object.entries({
      is: {hint: source.hint, vagueHint: source.vagueHint}, ...source.hintTranslations,
    })) {
      const instruction = source.answerFormInstructions?.[language];
      const shown = exerciseHint(lookup, answer, language);
      assert.deepEqual(shown, instruction ? {
        hint: pair.hint + '\n' + instruction,
        vagueHint: pair.vagueHint + '\n' + instruction,
      } : pair, `${id}/${language}`);
      if (instruction) {
        const words = instruction.normalize('NFC').toLocaleUpperCase('is').match(/[\p{L}\p{M}]+/gu) ?? [];
        assert.ok(!words.includes(source.displayWord), `${id}/${language} instruction discloses the answer`);
      }
    }
    assert.deepEqual(exerciseHint(lookup, peer, 'is'), { hint: source.hint, vagueHint: source.vagueHint }, id);
  }

  const repeat = planIcelandicOrdinaryImport(lookup, [...linkSources].reverse(), {
    ...links, entryIds: [...links.entryIds].reverse(),
  });
  assert.deepEqual(repeat.rejected, []);
  assert.deepEqual(repeat.additions, []);
  assert.deepEqual(repeat.clueChanges, []);
  assert.deepEqual(repeat.translationLinkChanges, []);
  assert.deepEqual(repeat.pendingAnswerForms, proposal.pendingAnswerForms);
  assert.deepEqual(repeat.unchanged, [...links.entryIds].sort());
});


test('the two new clothing pairs use exact Swedish answers and keep their original forms', () => {
  const {addReviewedSwedishPeerEntries, buildIcelandicOrdinaryPilot} = require('./icelandic-ordinary-pilot-runtime.cjs');
  const rows = new Map(buildIcelandicOrdinaryPilot(catalogue).map(row => [row.entryId, row]));
  const expected = [
    ['is.ordinary.07.17', 'HANSKAR', 'subject.clothing.finger-gloves.sv', 'HANDSKAR', 'plural', 'hard', 'medium'],
    ['is.ordinary.19.12', 'BINDI', 'subject.clothing.long-necktie.sv', 'SLIPS', 'singular', 'easy', 'easy'],
  ];
  const approvedSwedishIds = new Set(expected.map(([, , id]) => id));
  const baseline = catalogue.entries.filter(entry => !approvedSwedishIds.has(entry.entryId));
  const rebuilt = {...catalogue, entries:[...baseline]};
  addReviewedSwedishPeerEntries(rebuilt);
  addReviewedSwedishPeerEntries(rebuilt);
  assert.deepEqual(rebuilt.entries.slice(baseline.length).map(entry => entry.entryId), [...approvedSwedishIds]);
  const collision = {...catalogue, entries:[...baseline, {...rebuilt.entries[baseline.length], entryId:'other.swedish.word'}]};
  assert.throws(() => addReviewedSwedishPeerEntries(collision), /Swedish vocabulary answer already exists: HANDSKAR/);
  for (const [id, answer, swedishId, swedishAnswer, number, icelandicLevel, swedishLevel] of expected) {
    const row = rows.get(id);
    const original = sources.flatMap(group => group.rows).find(entry => entry.entryId === id);
    const approval = linkedEntries.swedishLinks[id];
    const source = applyReviewedLinkClues(original, approval);
    const peer = catalogue.entries.find(entry => entry.entryId === swedishId);
    assert.notDeepEqual(source.hintTranslations.sv, original.hintTranslations.sv);
    assert.equal(applyReviewedLinkClues({...original, displayWord: 'ANNAD'}, approval), undefined);
    assert.deepEqual([row.answer, row.swedishId, row.swedishAnswer, row.level], [answer, swedishId, swedishAnswer, icelandicLevel]);
    assert.equal(source.grammaticalNumber, number);
    assert.equal(peer.grammaticalNumber, number);
    assert.deepEqual(peer.categoryIds, ['legacy-4b6cc3a4646572']);
    assert.deepEqual(peer.acceptedAnswers, [swedishAnswer]);
    assert.equal(levels.sv[swedishId].level, swedishLevel);
    assert.equal(catalogue.entries.filter(entry => entry.language === 'sv' && entry.exerciseType === 'vocabulary' && entry.acceptedAnswers.includes(swedishAnswer)).length, 1);
    assert.deepEqual(Object.keys(source.hintTranslations).sort(), Object.keys(catalogue.languageVariants).sort());
    for (const pair of [row.hints.is, ...Object.values(source.hintTranslations)]) {
      assert.notEqual(pair.hint, pair.vagueHint);
      const clueTokens = (pair.hint + ' ' + pair.vagueHint).normalize('NFC').toUpperCase().match(/[\p{L}\p{M}]+/gu);
      assert(!clueTokens.includes(answer) && !clueTokens.includes(swedishAnswer));
    }
  }
  assert.match(rows.get('is.ordinary.07.17').hints.sv.hint, /eget fack för varje finger/);
  assert.match(rows.get('is.ordinary.19.12').hints.sv.hint, /hänger ned framför bröstet/);
  for (const legacyId of ['legacy.sv.0495', 'legacy.sv.0507']) {
    assert(![...rows.values()].some(row => row.swedishId === legacyId));
  }
});

test('the reviewed School, Food, Home and Actions pairs use exact answers and do not reveal the answer in either direction', () => {
  const { buildIcelandicOrdinaryPilot } = require('./icelandic-ordinary-pilot-runtime.cjs');
  const rows = new Map(buildIcelandicOrdinaryPilot(catalogue).map(row => [row.entryId, row]));
  const approved = [
    ['is.ordinary.02.20', 'BLÝANTUR', 'subject.school.graphite-pencil.sv', 'BLYERTSPENNA', 'legacy-536b6f6c61', 'hard', 'medium'],
    ['is.ordinary.02.22', 'PAPPÍR', 'subject.school.paper-material.sv', 'PAPPER', 'legacy-536b6f6c61', 'medium', 'easy'],
    ['is.ordinary.02.26', 'APPELSÍNA', 'subject.food.orange-fruit.sv', 'APELSIN', 'food', 'hard', 'easy'],
    ['is.ordinary.02.29', 'SYKUR', 'subject.food.sugar.sv', 'SOCKER', 'food', 'medium', 'easy'],
    ['is.ordinary.23.01', 'LYKLABORÐ', 'school.technology.keyboard.sv', 'TANGENTBORD', 'legacy-536b6f6c61', 'hard', 'hard'],
    ['is.ordinary.23.02', 'SKJÁR', 'school.technology.screen.sv', 'SKÄRM', 'legacy-536b6f6c61', 'easy', 'easy'],
    ['is.ordinary.23.03', 'PRENTARI', 'school.technology.printer.sv', 'SKRIVARE', 'legacy-536b6f6c61', 'medium', 'medium'],
    ['is.ordinary.23.04', 'HEYRNARTÓL', 'school.technology.headphones.sv', 'HÖRLURAR', 'legacy-536b6f6c61', 'medium', 'medium'],
    ['is.ordinary.23.05', 'SPJALDTÖLVA', 'school.technology.tablet.sv', 'SURFPLATTA', 'legacy-536b6f6c61', 'hard', 'medium'],
    ['is.ordinary.23.06', 'SNJALLSÍMI', 'school.technology.smartphone.sv', 'SMARTMOBIL', 'legacy-536b6f6c61', 'hard', 'medium'],
    ['is.ordinary.23.07', 'HLEÐSLUTÆKI', 'school.technology.charger.sv', 'LADDARE', 'legacy-536b6f6c61', 'hard', 'medium'],
    ['is.ordinary.23.08', 'RAFHLAÐA', 'school.technology.battery.sv', 'BATTERI', 'legacy-536b6f6c61', 'medium', 'easy'],
    ['is.ordinary.23.09', 'TÖLVUMÚS', 'school.technology.computer-mouse.sv', 'DATORMUS', 'legacy-536b6f6c61', 'hard', 'medium'],
    ['is.ordinary.23.10', 'VEFMYNDAVÉL', 'school.technology.webcam.sv', 'WEBBKAMERA', 'legacy-536b6f6c61', 'hard', 'medium'],
    ['is.ordinary.23.11', 'NETBEINIR', 'school.technology.router.sv', 'ROUTER', 'legacy-536b6f6c61', 'hard', 'hard'],
    ['is.ordinary.23.12', 'MINNISLYKILL', 'school.technology.usb-memory.sv', 'USB-MINNE', 'legacy-536b6f6c61', 'hard', 'medium'],
    ['is.ordinary.23.13', 'HÁTALARI', 'school.technology.loudspeaker.sv', 'HÖGTALARE', 'legacy-536b6f6c61', 'medium', 'medium'],
    ['is.ordinary.23.14', 'FORRIT', 'school.technology.program.sv', 'PROGRAM', 'legacy-536b6f6c61', 'medium', 'medium'],
    ['is.ordinary.23.15', 'VEFSÍÐA', 'school.technology.web-page.sv', 'WEBBSIDA', 'legacy-536b6f6c61', 'medium', 'medium'],
    ['is.ordinary.23.16', 'SNERTISKJÁR', 'school.technology.touchscreen.sv', 'PEKSKÄRM', 'legacy-536b6f6c61', 'hard', 'medium'],
    ['is.ordinary.03.27', 'TALA', 'ordinary.verb.talk.sv', 'PRATA', 'legacy-48616e646c696e676172', 'easy', 'easy'],
    ['is.ordinary.03.29', 'GRÁTA', 'ordinary.verb.cry.sv', 'GRÅTA', 'legacy-48616e646c696e676172', 'medium', 'easy'],
    ['is.ordinary.03.30', 'TELJA', 'ordinary.verb.count.sv', 'RÄKNA', 'legacy-48616e646c696e676172', 'medium', 'medium'],
    ['is.ordinary.03.31', 'HJÁLPA', 'ordinary.verb.help.sv', 'HJÄLPA', 'legacy-48616e646c696e676172', 'hard', 'medium'],
    ['is.ordinary.291.01', 'DYRABJALLA', 'ordinary.common.home-entrance-doorbell.sv', 'DÖRRKLOCKA', 'legacy-48656d6d61', 'medium', 'medium'],
    ['is.ordinary.291.02', 'HURÐARHÚNN', 'ordinary.common.home-round-turning-doorknob.sv', 'DÖRRKNOPP', 'legacy-48656d6d61', 'hard', 'hard'],
    ['is.ordinary.291.03', 'LJÓSAROFI', 'ordinary.common.home-light-switch.sv', 'LJUSKNAPP', 'legacy-48656d6d61', 'medium', 'medium'],
    ['is.ordinary.295.01', 'HURÐASTOPPARI', 'ordinary.common.home-doorstop-floor-wedge.sv', 'DÖRRKIL', 'legacy-48656d6d61', 'hard', 'hard'],
    ['is.ordinary.295.02', 'HURÐARBLAÐ', 'ordinary.common.home-moving-door-leaf.sv', 'DÖRRBLAD', 'legacy-48656d6d61', 'hard', 'hard'],
    ['is.ordinary.302.01', 'FATAHENGI', 'ordinary.common.home-storage-open-coat-rack.sv', 'KLÄDSTÄLLNING', 'legacy-48656d6d61', 'hard', 'hard'],
    ['is.ordinary.305.01', 'REGNHLÍFASTANDUR', 'ordinary.common.home-entry-umbrella-stand.sv', 'PARAPLYSTÄLL', 'legacy-48656d6d61', 'hard', 'hard'],
    ['is.ordinary.307.01', 'HATTAHILLA', 'ordinary.common.home-entry-open-hat-shelf.sv', 'HATTHYLLA', 'legacy-48656d6d61', 'hard', 'hard'],
    ['is.ordinary.300.01', 'SKÓHILLA', 'ordinary.common.home-storage-shoe-rack.sv', 'SKOHYLLA', 'legacy-48656d6d61', 'medium', 'medium'],
    ['is.ordinary.294.01', 'BRÉFALÚGA', 'ordinary.common.home-door-letter-slot.sv', 'BREVINKAST', 'legacy-48656d6d61', 'medium', 'medium'],
    ['is.ordinary.294.02', 'DYRASÍMI', 'ordinary.common.home-entrance-two-way-intercom.sv', 'PORTTELEFON', 'legacy-48656d6d61', 'medium', 'medium'],
    ['is.ordinary.food-plum', 'PLÓMA', 'ordinary.food.plum-fruit.sv', 'PLOMMON', 'food', 'medium', 'medium'],
    ['is.ordinary.food-garlic', 'HVÍTLAUKUR', 'ordinary.food.garlic-bulb.sv', 'VITLÖK', 'food', 'hard', 'easy'],
  ];
  for (const [id, answer, swedishId, swedishAnswer, category, isLevel, svLevel] of approved) {
    const row = rows.get(id);
    assert.deepEqual([row.answer, row.swedishId, row.swedishAnswer, row.categoryIds[0], row.level],
      [answer, swedishId, swedishAnswer, category, isLevel]);
    assert.deepEqual(levels.sv[swedishId], {word: swedishAnswer, level: svLevel});
    const matchingSwedish = catalogue.entries.filter(entry => entry.language === 'sv' && entry.reviewStatus === 'published'
      && entry.exerciseType === 'vocabulary' && entry.acceptedAnswers.includes(swedishAnswer));
    assert.deepEqual(matchingSwedish.map(entry => entry.entryId), [swedishId]);
    const pairs = linkedEntries.swedishLinks[id].reviewedClues.hintTranslations;
    assert.deepEqual(Object.keys(pairs).sort(), Object.keys(catalogue.languageVariants).sort());
    for (const {hint, vagueHint} of [row.hints.is, ...Object.values(pairs)]) {
      assert.notEqual(hint, vagueHint);
      const tokens = (hint + ' ' + vagueHint).normalize('NFC').toUpperCase().match(/[\p{L}\p{M}]+/gu);
      assert(!tokens.includes(answer) && !tokens.includes(swedishAnswer), id);
    }
  }
  assert.doesNotMatch(rows.get('is.ordinary.02.26').hints.is.hint, /appelsín/iu);
  assert.doesNotMatch(rows.get('is.ordinary.23.03').hints.is.hint, /prent/iu);
  assert.match(rows.get('is.ordinary.23.04').hints.is.vagueHint, /(?:^|\s)þau(?:\s|$)/iu);
  for (const [id, number] of Object.entries({
    'school.technology.keyboard.sv': 'singular',
    'school.technology.screen.sv': 'singular',
    'school.technology.printer.sv': 'singular',
    'school.technology.headphones.sv': 'plural',
    'school.technology.tablet.sv': 'singular',
    'school.technology.smartphone.sv': 'singular',
    'school.technology.charger.sv': 'singular',
    'school.technology.battery.sv': 'singular',
    'school.technology.computer-mouse.sv': 'singular',
    'school.technology.webcam.sv': 'singular',
    'school.technology.router.sv': 'singular',
    'school.technology.usb-memory.sv': 'singular',
    'school.technology.loudspeaker.sv': 'singular',
    'school.technology.program.sv': 'singular',
    'school.technology.web-page.sv': 'singular',
    'school.technology.touchscreen.sv': 'singular',
    'ordinary.common.home-door-letter-slot.sv': 'singular',
    'ordinary.common.home-entrance-two-way-intercom.sv': 'singular',
  })) {
    assert.equal(catalogue.entries.find(entry => entry.entryId === id)?.grammaticalNumber, number, id);
  }
  const pen = rows.get('is.ordinary.02.21');
  assert.deepEqual([pen.answer, pen.swedishId, pen.swedishAnswer], ['PENNI', 'legacy.sv.0202', 'PENNA']);
});

test('the action verbs keep the separate Swedish grammar exercises and Icelandic infinitive instructions', () => {
  const { buildIcelandicOrdinaryPilot } = require('./icelandic-ordinary-pilot-runtime.cjs');
  const rows = new Map(buildIcelandicOrdinaryPilot(catalogue).map(row => [row.entryId, row]));
  for (const id of ['is.grammar.16.09', 'is.grammar.16.10', 'is.grammar.16.12']) {
    assert(!rows.has(id), `Past-tense exercise requires a separate review: ${id}`);
  }
  for (const [sourceId, grammarId] of [
    ['is.ordinary.03.27', 'wordclass.20261101.sv.verb.010.0'],
    ['is.ordinary.03.29', 'wordclass.20261101.sv.verb.015.0'],
    ['is.ordinary.03.30', 'wordclass.20261101.sv.verb.022.0'],
    ['is.ordinary.03.31', 'wordclass.20261101.sv.verb.037.0'],
  ]) {
    const row = rows.get(sourceId);
    const grammar = catalogue.entries.find(entry => entry.entryId === grammarId);
    assert.deepEqual([grammar.exerciseType, grammar.partOfSpeech, grammar.acceptedAnswers[0]],
      ['grammar-completion', 'verb', row.swedishAnswer], grammarId);
    assert.equal(row.partOfSpeech, 'verb', sourceId);
    const source = require('../content/source/icelandic-03.json').rows.find(entry => entry.entryId === sourceId);
    assert.equal(source.verbForm, 'infinitive', sourceId);
    assert.deepEqual(row.answerFormInstructions, source.answerFormInstructions, sourceId);
    assert.deepEqual(Object.keys(row.answerFormInstructions).sort(),
      ['is', ...Object.keys(catalogue.languageVariants)].sort(), sourceId);
    assert.match(row.answerFormInstructions.sv, /utan ordet „að“/u, sourceId);
  }
});

test('the 14 reviewed Swedish clue pairs describe their intended Icelandic vocabulary answers', () => {
  const { buildIcelandicOrdinaryPilot } = require('./icelandic-ordinary-pilot-runtime.cjs');
  const rows = new Map(buildIcelandicOrdinaryPilot(catalogue).map(row => [row.entryId, row]));
  const approved = [
    ['334.02', 'NÅL', /syr|tråden/i], ['334.03', 'TRÅD', /syr|tygbitar/i],
    ['334.08', 'MORGONROCK', /plagg|duschen/i], ['334.10', 'KAM', /håret/i],
    ['336.03', 'SPIK', /hammare|brädorna/i], ['336.10', 'LJUS', /veke|stearin/i],
    ['337.09', 'GRÖT', /gryn|kanel/i], ['339.03', 'DUK', /bordet|bordsskivan/i],
    ['339.04', 'BAND', /remsa|rosett/i], ['339.07', 'KLOSS', /stapla|torn/i],
    ['340.05', 'REP', /snöre|bryggan/i], ['340.06', 'GUNGA', /sits|lekplatsen/i],
    ['341.03', 'LOCK', /kastrull|grytan/i], ['341.08', 'GÅRD', /intill ett hus|utanför huset/i],
  ];
  for (const [suffix, swedishAnswer, distinguishingDetail] of approved) {
    const id = `is.ordinary.${suffix}`;
    const row = rows.get(id);
    assert.ok(row, id);
    assert.equal(row.swedishAnswer, swedishAnswer, id);
    const {hint, vagueHint} = row.hints.sv;
    assert.ok(hint.trim() && vagueHint.trim(), id);
    assert.notEqual(hint, vagueHint, id);
    assert.match(`${hint} ${vagueHint}`, distinguishingDetail, id);
    for (const clue of [hint, vagueHint]) {
      assert.doesNotMatch(clue, /^(ordet betyder|när kan man använda eller hitta)\b/iu, id);
      const tokens = clue.normalize('NFC').toUpperCase().match(/[\p{L}\p{M}]+/gu) ?? [];
      assert.ok(!tokens.includes(row.answer) && !tokens.includes(swedishAnswer), id);
    }
  }
});

test('the legacy noun source adapter preserves the answer and supplies every current clue language', () => {
  const adapted = sources.flatMap(source => source.rows).find(row => row.entryId === 'is.ordinary.321.01');
  assert.equal(adapted.displayWord, 'RÓT');
  assert.equal(adapted.answerFormInstruction, nounNominativeSingularInstructions.is);
  assert.deepEqual(adapted.answerFormInstructions, nounNominativeSingularInstructions);
  assert.deepEqual(Object.keys(adapted.answerFormInstructions).sort(), ['da','de','en','es','fi','fr','is','ja','ko','nb','sr','sv','zh-Hans'].sort());
});

test('the runtime keeps 477 vocabulary rows and the 92 reviewed Icelandic grammar rows', () => {
  const {buildIcelandicOrdinaryPilot} = require('./icelandic-ordinary-pilot-runtime.cjs');
  const rows = buildIcelandicOrdinaryPilot(catalogue);
  assert.equal(rows.length, 569);
  const vocabulary = rows.filter(row => row.exerciseType === 'vocabulary');
  assert.equal(vocabulary.length, 477);
  const vocabularyIds = new Set(vocabulary.map(row => row.entryId));
  const orangePlural = grammarSources.at(-1).rows.find(row => row.entryId === 'is.grammar.33.15');
  assert.equal(orangePlural.baseEntryId, 'is.ordinary.02.26');
  assert.deepEqual(orangePlural.acceptedAnswers, ['APPELSÍNUR']);
  assert.equal(orangePlural.context, 'Í skálinni liggja þrjár ___.');
  assert.equal(orangePlural.level, 'medium');
  const activeOrangePlural = rows.find(row => row.entryId === 'is.grammar.33.15');
  assert.deepEqual(activeOrangePlural.categoryIds, ['food']);
  assert.equal(activeOrangePlural.answer, 'APPELSÍNUR');
  assert.equal(activeOrangePlural.swedishId, undefined);
  for (const pair of Object.values(orangePlural.pairs)) {
    assert.notEqual(pair.hint, pair.vagueHint);
    for (const clue of Object.values(pair)) {
      assert.equal(clue.match(/___/gu)?.length, 1);
      assert.doesNotMatch(clue, /APPELSÍNUR/iu);
    }
  }
  const cucumber = grammarSources.flatMap(source => source.rows).find(row => row.entryId === 'is.ordinary.24.12');
  const original = require('../content/source/icelandic-24-food-plurals-20261122.json').rows.find(row => row.entryId === 'is.ordinary.24.12');
  assert.equal(original.singular, 'AGÚRKA');
  assert.deepEqual(original.acceptedAnswers, ['AGÚRKUR']);
  assert.equal(cucumber.baseEntryId, 'is.ordinary.18.09');
  assert.equal(vocabulary.find(row => row.entryId === cucumber.baseEntryId)?.answer, 'GÚRKA');
  assert.equal(cucumber.context, 'Í grænmetiskörfunni eru tvær ___.');
  assert.deepEqual(cucumber.acceptedAnswers, ['GÚRKUR']);
  assert.equal(cucumber.level, 'medium');
  for (const pair of Object.values(cucumber.pairs)) {
    for (const clue of Object.values(pair)) {
      assert.match(clue, /GÚRKA/u);
      assert.doesNotMatch(clue, /GÚRKUR/iu);
    }
  }
  const stagedVocabulary = planIcelandicOrdinaryImport(catalogue, sources, selection).additions.map(({after}) => after);
  const clueLocales = [...Object.keys(catalogue.languageVariants), 'is'];
  const compatibleSource = grammarSources.flatMap(source => {
    const rows = source.rows.filter(row => vocabularyIds.has(row.baseEntryId ?? row.sourceEntryId)
      && !['is.grammar.16.09', 'is.grammar.16.10', 'is.grammar.16.12'].includes(row.entryId));
    if (!rows.length) return [];
    const selected = {...source, rows};
    return adaptLegacyNounPluralSource(selected, stagedVocabulary, clueLocales).rows;
  });
  const sunflower = require('../content/source/icelandic-251.json').rows.find(row => row.entryId === 'is.grammar.251.06');
  assert.equal(sunflower.baseEntryId, 'is.ordinary.250.05');
  assert(vocabularyIds.has(sunflower.baseEntryId));
  assert.equal(sunflower.displayWord, 'SÓLBLÓM');
  assert.equal(sunflower.context, 'Tvö ___ blómstruðu við girðinguna í ágúst.');
  compatibleSource.push(sunflower);
  const addedFoodGrammar = require('../content/source/icelandic-food-plurals-grammar-20261208.json').rows;
  assert.deepEqual(addedFoodGrammar.map(row => [row.entryId, row.baseEntryId, row.displayWord, row.level]), [
    ['is.ordinary.24.06', 'is.ordinary.food-plum', 'PLÓMUR', 'medium'],
    ['is.ordinary.24.14', 'is.ordinary.food-garlic', 'HVÍTLAUKAR', 'hard'],
  ]);
  assert.equal(addedFoodGrammar[0].context, 'Í skálinni liggja þrjár fjólubláar ___.');
  assert.equal(addedFoodGrammar[1].context, 'Á brettinu liggja tveir heilir ___.');
  for (const row of addedFoodGrammar) {
    assert.deepEqual(row.acceptedAnswers, [row.displayWord]);
    for (const pair of Object.values(row.pairs)) {
      for (const clue of Object.values(pair)) {
        assert.equal(clue.match(/___/gu)?.length, 1);
        assert(!clue.toLocaleUpperCase('is').includes(row.displayWord), row.entryId);
      }
    }
  }
  compatibleSource.push(...addedFoodGrammar);
  const homeGrammar = adaptLegacyNounPluralSource(reviewedHomePluralSource, stagedVocabulary, clueLocales);
  assert.deepEqual(homeGrammar.rows.map(row => [row.entryId, row.baseEntryId, row.displayWord, row.level, row.context]), [
    ['is.ordinary.298.01', 'is.ordinary.294.01', 'BRÉFALÚGUR', 'hard', 'Tvær ___ voru settar í hurðirnar.'],
    ['is.ordinary.298.02', 'is.ordinary.294.02', 'DYRASÍMAR', 'hard', 'Tveir ___ biluðu sama dag.'],
  ]);
  for (const row of homeGrammar.rows) {
    assert.deepEqual(row.acceptedAnswers, [row.displayWord], row.entryId);
    assert.deepEqual(Object.keys(row.pairs), clueLocales, row.entryId);
    const played = rows.find(entry => entry.entryId === row.entryId);
    assert.equal(played.categoryIds[0], 'legacy-48656d6d61', row.entryId);
    for (const pair of Object.values(row.pairs)) {
      for (const clue of Object.values(pair)) {
        assert.equal(clue.match(/___/gu)?.length, 1, row.entryId);
        assert(!clue.toLocaleUpperCase('is').includes(row.displayWord), row.entryId);
      }
    }
  }
  compatibleSource.push(...homeGrammar.rows);
  const definiteSingular = adaptIcelandicGrammarSource(reviewedHomeDefiniteSource, stagedVocabulary, clueLocales);
  assert.deepEqual(definiteSingular.rows.map(row => [row.entryId, row.baseEntryId, row.displayWord, row.level, row.context]), [
    ['is.ordinary.296.01', 'is.ordinary.294.01', 'BRÉFALÚGAN', 'hard', '___ er of mjó fyrir umslagið.'],
    ['is.ordinary.296.02', 'is.ordinary.294.02', 'DYRASÍMINN', 'medium', '___ við innganginn virkar aftur.'],
  ]);
  assert.doesNotMatch(definiteSingular.rows[0].pairs.is.vagueHint, /\brifan\b/iu);
  assert.doesNotMatch(definiteSingular.rows[1].pairs.is.vagueHint, /\btækið\b/iu);
  for (const row of definiteSingular.rows) {
    assert.equal(rows.find(entry => entry.entryId === row.entryId)?.categoryIds[0], 'legacy-48656d6d61');
    assert.deepEqual(row.acceptedAnswers, [row.displayWord]);
    for (const pair of Object.values(row.pairs)) {
      for (const clue of Object.values(pair)) {
        assert.equal(clue.match(/___/gu)?.length, 1, row.entryId);
        assert(!clue.toLocaleUpperCase('is').includes(row.displayWord), row.entryId);
      }
    }
  }
  compatibleSource.push(...definiteSingular.rows);
  const fixtureForms = [reviewedHomeFixtureDefiniteSource, reviewedHomeFixturePluralSource]
    .flatMap(source => adaptIcelandicGrammarSource(source, stagedVocabulary, clueLocales).rows);
  assert.deepEqual(fixtureForms.map(row => [row.entryId, row.baseEntryId, row.displayWord, row.level]), [
    ['is.ordinary.292.01', 'is.ordinary.291.01', 'DYRABJALLAN', 'medium'],
    ['is.ordinary.292.02', 'is.ordinary.291.02', 'HURÐARHÚNNINN', 'hard'],
    ['is.ordinary.292.03', 'is.ordinary.291.03', 'LJÓSAROFINN', 'medium'],
    ['is.ordinary.293.01', 'is.ordinary.291.01', 'DYRABJÖLLUR', 'hard'],
    ['is.ordinary.293.02', 'is.ordinary.291.02', 'HURÐARHÚNAR', 'hard'],
    ['is.ordinary.293.03', 'is.ordinary.291.03', 'LJÓSAROFAR', 'hard'],
  ]);
  for (const row of fixtureForms) {
    assert.equal(rows.find(entry => entry.entryId === row.entryId)?.categoryIds[0], 'legacy-48656d6d61');
    assert.deepEqual(row.acceptedAnswers, [row.displayWord], row.entryId);
    assert.deepEqual(Object.keys(row.pairs), clueLocales, row.entryId);
    for (const pair of Object.values(row.pairs)) {
      for (const clue of Object.values(pair)) {
        assert.equal(clue.match(/___/gu)?.length, 1, row.entryId);
        assert(!clue.toLocaleUpperCase('is').includes(row.displayWord), row.entryId);
      }
    }
  }
  compatibleSource.push(...fixtureForms);
  const doorPartForms = reviewedDoorPartGrammarSources.flatMap(source =>
    adaptIcelandicGrammarSource(source, stagedVocabulary, clueLocales).rows);
  assert.deepEqual(doorPartForms.map(row => [row.entryId, row.baseEntryId, row.displayWord, row.level, row.context]), [
    ['is.ordinary.297.01', 'is.ordinary.295.02', 'HURÐARBLAÐIÐ', 'hard', 'Karmurinn er nýr en ___ er enn gamalt.'],
    ['is.ordinary.297.02', 'is.ordinary.295.02', 'HURÐARBLÖÐ', 'hard', 'Tvö ___ liggja á búkkum á meðan málningin þornar.'],
    ['is.ordinary.299.01', 'is.ordinary.295.01', 'HURÐASTOPPARINN', 'hard', '___ liggur undir hurðinni og heldur henni opinni.'],
    ['is.ordinary.299.02', 'is.ordinary.295.01', 'HURÐASTOPPARAR', 'hard', 'Tveir ___ halda dyrunum opnum.'],
  ]);
  assert.match(doorPartForms[3].pairs.is.vagueHint, /lítinn fleyg undir hvorri hurð/u);
  for (const row of doorPartForms) {
    assert.equal(rows.find(entry => entry.entryId === row.entryId)?.categoryIds[0], 'legacy-48656d6d61');
    assert.deepEqual(Object.keys(row.pairs), clueLocales);
    for (const {hint, vagueHint} of Object.values(row.pairs)) {
      for (const clue of [hint, vagueHint]) {
        assert.equal(clue.match(/___/gu)?.length, 1, row.entryId);
        const words = clue.normalize('NFC').toLocaleUpperCase('is').match(/[\p{L}\p{M}]+/gu) ?? [];
        assert(!words.includes(row.displayWord), row.entryId);
      }
    }
  }
  compatibleSource.push(...doorPartForms);
  const shoeRackForms = reviewedShoeRackGrammarSources.flatMap(source =>
    adaptIcelandicGrammarSource(source, stagedVocabulary, clueLocales).rows);
  assert.deepEqual(shoeRackForms.map(row => [row.entryId, row.baseEntryId, row.displayWord, row.level, row.context, row.target]), [
    ['is.ordinary.301.01', 'is.ordinary.300.01', 'SKÓHILLAN', 'hard', '___ stendur við útidyrnar.',
      {grammaticalCase: 'nominative', grammaticalNumber: 'singular', definiteness: 'definite'}],
    ['is.ordinary.301.02', 'is.ordinary.300.01', 'SKÓHILLUR', 'hard', 'Tvær ___ standa í forstofunni.',
      {grammaticalCase: 'nominative', grammaticalNumber: 'plural', definiteness: 'indefinite'}],
  ]);
  for (const row of shoeRackForms) {
    assert.deepEqual(rows.find(entry => entry.entryId === row.entryId)?.categoryIds, ['legacy-48656d6d61']);
  }
  compatibleSource.push(...shoeRackForms);
  const coatRackForms = reviewedCoatRackGrammarSources.flatMap(source =>
    adaptIcelandicGrammarSource(source, stagedVocabulary, clueLocales).rows);
  assert.deepEqual(coatRackForms.map(row => [row.entryId, row.baseEntryId, row.displayWord, row.level, row.context, row.target]), [
    ['is.ordinary.303.01', 'is.ordinary.302.01', 'FATAHENGIÐ', 'hard', '___ stendur við innganginn og tekur við blautum yfirhöfnum.',
      {grammaticalCase: 'nominative', grammaticalNumber: 'singular', definiteness: 'definite'}],
    ['is.ordinary.304.01', 'is.ordinary.302.01', 'FATAHENGIN', 'hard', '___ standa við innganginn og taka við blautum yfirhöfnum.',
      {grammaticalCase: 'nominative', grammaticalNumber: 'plural', definiteness: 'definite'}],
  ]);
  for (const row of coatRackForms) {
    assert.deepEqual(row.acceptedAnswers, [row.displayWord], row.entryId);
    assert.deepEqual(rows.find(entry => entry.entryId === row.entryId)?.categoryIds, ['legacy-48656d6d61']);
    for (const {hint, vagueHint} of Object.values(row.pairs)) {
      for (const clue of [hint, vagueHint]) {
        assert.equal(clue.match(/___/gu)?.length, 1, row.entryId);
        assert(!(clue.toLocaleUpperCase('is').match(/[\p{L}\p{M}]+/gu) ?? []).includes(row.displayWord), row.entryId);
      }
    }
  }
  compatibleSource.push(...coatRackForms);
  const hallStorageForms = reviewedHallStorageGrammarSources.flatMap(source =>
    adaptIcelandicGrammarSource(source, stagedVocabulary, clueLocales).rows);
  const indefinitePlural = {grammaticalCase: 'nominative', grammaticalNumber: 'plural', definiteness: 'indefinite'};
  assert.deepEqual(hallStorageForms.map(row => [row.entryId, row.baseEntryId, row.displayWord, row.level, row.context, row.target]), [
    ['is.ordinary.306.01', 'is.ordinary.305.01', 'REGNHLÍFASTANDAR', 'hard', 'Tveir ___ eru við innganginn á rigningardögum.', indefinitePlural],
    ['is.ordinary.308.01', 'is.ordinary.307.01', 'HATTAHILLUR', 'hard', 'Tvær ___ eru á veggnum í forstofunni.', indefinitePlural],
  ]);
  for (const row of hallStorageForms) {
    assert.deepEqual(row.acceptedAnswers, [row.displayWord], row.entryId);
    assert.deepEqual(rows.find(entry => entry.entryId === row.entryId)?.categoryIds, ['legacy-48656d6d61']);
    for (const {hint, vagueHint} of Object.values(row.pairs)) {
      assert.equal(hint.split(row.parentLemma).length, 2, row.entryId);
      for (const clue of [hint, vagueHint]) {
        assert.equal(clue.match(/___/gu)?.length, 1, row.entryId);
        assert(!(clue.toLocaleUpperCase('is').match(/[\p{L}\p{M}]+/gu) ?? []).includes(row.displayWord), row.entryId);
      }
    }
  }
  compatibleSource.push(...hallStorageForms);
  const grammar = rows.filter(row => row.exerciseType === 'grammar-completion');
  assert.equal(grammar.length, 92);
  assert.deepEqual(grammar.map(row => row.entryId), compatibleSource.map(row => row.entryId));
  for (const [index, row] of grammar.entries()) {
    const source = compatibleSource[index];
    assert.equal(row.answer, source.displayWord);
    assert.equal(row.level, source.level);
    assert.equal(gameplayWordLevel({
      entryId: row.entryId,
      word: row.answer,
      exerciseType: row.exerciseType,
      categoryIds: row.categoryIds,
    }, 'is'), source.level, row.entryId);
    assert.equal(row.partOfSpeech, source.partOfSpeech);
    assert.equal(row.swedishId, undefined);
    assert.equal(row.swedishAnswer, undefined);
    assert.deepEqual(row.hints, {is: source.pairs.is, sv: source.pairs.sv});
  }
});
