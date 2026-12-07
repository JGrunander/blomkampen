const assert = require('node:assert/strict');
const test = require('node:test');
const { planIcelandicOrdinaryImport } = require('./plan-icelandic-ordinary-import.cjs');

const row = { entryId: 'is.ordinary.01.11', conceptId: 'core.apple', language: 'is', exerciseType: 'vocabulary', displayWord: 'EPLI', acceptedAnswers: ['EPLI'], categoryIds: ['food'], partOfSpeech: 'noun', level: 'easy', hint: 'Ávöxtur sem vex á tré.', vagueHint: 'Oft í nesti og stundum bakað í böku.', hintTranslations: {sv: {hint: 'En frukt som växer på träd.', vagueHint: 'Kan ligga i matsäcken eller i en paj.'}} };
const peer = {entryId: 'legacy.sv.apple', conceptId: 'core.apple', language: 'sv', reviewStatus: 'published', exerciseType: 'vocabulary', acceptedAnswers: ['ÄPPLE']};
const catalogue = {languageVariants: {sv: {locale:'sv-SE'}}, categories: [{id:'food'}], entries: [peer]};
const source = {sourcePath: 'content/source/icelandic-01.json', rows: [row]};
const plan = ({base = catalogue, sources = [source], ids = [row.entryId]} = {}) => planIcelandicOrdinaryImport(base, sources, ids);

test('maps both directions to the stable Swedish concept and never approves publication', () => {
  const before = structuredClone(catalogue);
  const result = plan();
  assert.equal(result.additions[0].after.reviewStatus, 'draft');
  assert.equal(result.additions[0].after.difficulty, 'easy');
  assert.deepEqual(result.additions[0].after.translationEntryIds, {sv: peer.entryId});
  assert.equal(result.additions[0].after.hintTranslations.sv.hint, row.hintTranslations.sv.hint);
  assert.deepEqual(result.clueChanges, [{entryId:peer.entryId,sourceEntryId:row.entryId,before:null,after:{hint:row.hint,vagueHint:row.vagueHint}}]);
  assert.equal(result.blockers.length, 2);
  assert.deepEqual(catalogue, before);
});

test('rerunning an already mapped entry and clue yields a no-op', () => {
  const first = plan();
  const mapped = first.additions[0].after;
  const sw = {...peer, hintTranslations: {is: first.clueChanges[0].after}};
  const result = plan({base: {...catalogue, entries: [sw, mapped]}});
  assert.deepEqual(result.unchanged, [row.entryId]);
  assert.deepEqual(result.additions, []);
  assert.deepEqual(result.clueChanges, []);
});

test('preserves the native clue and validates a separate clue for the exact Swedish answer', () => {
  const reversePair = {hint:'Móðir móður þinnar.', vagueHint:'Hún á dóttur sem er mamma þín.'};
  const sourceRow = {
    ...row,
    swedishAnswerClue:{swedishEntryId:peer.entryId, answer:peer.acceptedAnswers[0], ...reversePair},
  };
  const sources = [{...source, rows:[sourceRow]}];
  const first = plan({sources});
  assert.deepEqual(first.rejected, []);
  assert.equal(first.additions[0].after.hint, row.hint);
  assert.equal(first.additions[0].after.vagueHint, row.vagueHint);
  assert.deepEqual(first.clueChanges[0].after, reversePair);

  const withClue = {...peer, hintTranslations:{is:reversePair}};
  const repeat = plan({sources, base:{...catalogue, entries:[withClue, first.additions[0].after]}});
  assert.deepEqual(repeat.rejected, []);
  assert.deepEqual(repeat.unchanged, [row.entryId]);
  assert.deepEqual(repeat.clueChanges, []);

  const stalePeer = {...peer, acceptedAnswers:['PÄRON']};
  const stale = plan({sources, base:{...catalogue, entries:[stalePeer]}});
  assert.match(stale.rejected[0].reason, /no longer matches the published Swedish answer/);
  assert.deepEqual(stale.additions, []);
  assert.deepEqual(stale.clueChanges, []);
});

test('a repeated ID never produces a partial candidate', () => {
  assert.match(plan({ids:[row.entryId,row.entryId]}).rejected[0].reason,/Duplicate stable ID/);
  assert.deepEqual(plan({sources:[source, source]}).additions, []);
});

test('rejects broken category, level, language and non-distinct clue pairs', () => {
  for (const change of [{categoryIds:['unknown']}, {level:'unknown'}, {language:'sv'}, {hintTranslations:{sv:{hint:'samma',vagueHint:'samma'}}}]) {
    const result = plan({sources: [{...source, rows: [{...row, ...change}]}]});
    assert.equal(result.rejected.length, 1);
    assert.equal(result.additions.length, 0);
  }
});

test('requires a single matching published Swedish peer and preserves existing clues', () => {
  const secondPeer = {...peer, entryId:'other-id'};
  for (const entries of [[], [peer, secondPeer], [{...peer,hintTranslations:{is:{hint:'old direct',vagueHint:'old vague'}}}]]) {
    const result = plan({base:{...catalogue,entries}});
    assert.equal(result.rejected.length, 1);
    assert.equal(result.clueChanges.length, 0);
  }
});

const linkedPeer = {...peer, conceptId:'another-source-concept', partOfSpeech:'noun', translationEntryIds:{en:'legacy.en.apple'}};
const explicitSelection = {
  entryIds: [row.entryId],
  swedishLinks: {
    [row.entryId]: {
      sourceConceptId: row.conceptId,
      targetEntryId: linkedPeer.entryId,
      targetConceptId: linkedPeer.conceptId,
      targetPrimaryAnswer: linkedPeer.acceptedAnswers[0],
      reviewReference: 'reviewed vocabulary pairing',
    },
  },
};

test('exports a two-way explicit link without changing the source concept or existing translations', () => {
  const result = plan({base:{...catalogue, entries:[linkedPeer]}, ids:explicitSelection});
  const mapped = result.additions[0].after;
  assert.equal(mapped.conceptId, row.conceptId);
  assert.deepEqual(mapped.translationEntryIds, {sv:linkedPeer.entryId});
  assert.deepEqual(result.translationLinkChanges, [{entryId:linkedPeer.entryId, language:'is', before:null, after:row.entryId, reviewReference:'reviewed vocabulary pairing'}]);
  assert.deepEqual(linkedPeer.translationEntryIds, {en:'legacy.en.apple'});
  const linkedSwedish = {...linkedPeer, translationEntryIds:{...linkedPeer.translationEntryIds, is:row.entryId}, hintTranslations:{is:result.clueChanges[0].after}};
  const repeat = plan({base:{...catalogue, entries:[mapped, linkedSwedish]}, ids:explicitSelection});
  assert.deepEqual(repeat.rejected, []);
  assert.deepEqual(repeat.unchanged, [row.entryId]);
  assert.deepEqual(repeat.clueChanges, []);
  assert.deepEqual(repeat.translationLinkChanges, []);
});

test('rejects explicit decisions with changed provenance, ineligible targets or an occupied reverse link', () => {
  for (const change of [{conceptId:'stale'}, {acceptedAnswers:['PÄRON']}, {reviewStatus:'draft'}, {exerciseType:'grammar-completion'}, {partOfSpeech:'verb'}, {translationEntryIds:{is:'different-is-id'}}]) {
    const result = plan({base:{...catalogue, entries:[{...linkedPeer, ...change}]}, ids:explicitSelection});
    assert.equal(result.rejected.length, 1);
    assert.deepEqual(result.additions, []);
    assert.deepEqual(result.translationLinkChanges, []);
  }
  const staleSource = {...source,rows:[{...row,conceptId:'stale-source'}]};
  assert.match(plan({base:{...catalogue,entries:[linkedPeer]},sources:[staleSource],ids:explicitSelection}).rejected[0].reason,/no longer matches/);
  assert.match(plan({ids:{...explicitSelection,entryIds:[]}}).rejected[0].reason,/outside the selection/);
});

test('rejects a normalized primary-answer collision, even across composed unicode', () => {
  const accentRow = {...row, displayWord:'MÚS', acceptedAnswers:['MÚS']};
  const prior = {entryId:'other-is-id', language:'is', exerciseType:'vocabulary', acceptedAnswers:[' MU\u0301S ']};
  const result = plan({base:{...catalogue,entries:[peer,prior]},sources:[{...source,rows:[accentRow]}]});
  assert.deepEqual(result.rejected[0].matches,['other-is-id']);
});

test('joins separate support files without duplicating the word or overwriting different clues', () => {
  const base = {...catalogue, languageVariants: {...catalogue.languageVariants, en: {locale:'en-GB'}}};
  const en = {hint:'Fruit from a tree.', vagueHint:'Often seen in a pie or lunch box.'};
  const extra = {entryId:row.entryId, conceptId:row.conceptId, displayWord:row.displayWord, translations:{en}};
  const sidecar = {sourcePath:'content/source/icelandic-01-support-en.json', rows:[extra]};
  const result = plan({base, sources:[sidecar, source]});
  assert.deepEqual(result, plan({base, sources:[source, sidecar]}));
  assert.equal(result.additions.length, 1);
  assert.deepEqual(result.additions[0].after.hintTranslations.en, en);
  assert.equal(result.additions[0].supportSources[0].sourcePath, sidecar.sourcePath);
  const changed = {...sidecar, sourcePath:'conflicting.json', rows:[{...extra, translations:{en:{...en, hint:'Different.'}}}]};
  assert.match(plan({base, sources:[source, sidecar, changed]}).rejected[0].reason,/Conflicting support clue pairs/);
  const wrongMeaning = {...sidecar, rows:[{...extra, conceptId:'other'}]};
  assert.match(plan({base, sources:[source, wrongMeaning]}).rejected[0].reason,/concept and answer/);
});

test('rejects invalid answer-form instructions without dropping the authored constraints', () => {
  const instructions = {is: 'Notaðu grunnmyndina.', sv: 'Använd grundformen.'};
  const formRow = {...row, grammaticalCase:'nominative', answerFormInstruction:instructions.is, answerFormInstructions:instructions};
  const from = (answerFormInstructions) => plan({sources: [{...source, rows: [{...formRow, answerFormInstructions}]}]});
  assert.deepEqual(from(instructions).additions[0].after.answerFormInstructions, instructions);
  for (const malformed of [undefined, [], {is: instructions.is}, {...instructions, is:'Annan text'}, {...instructions, sv:'   '}, {...instructions, unsupported:'Unsupported'}]) {
    const result = from(malformed);
    assert.deepEqual(result.additions, []);
    assert.deepEqual(result.clueChanges, []);
    assert.match(result.rejected[0].reason, /answer-form instruction/);
  }
});
