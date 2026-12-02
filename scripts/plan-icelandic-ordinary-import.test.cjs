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
