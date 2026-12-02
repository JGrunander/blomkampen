const assert = require('node:assert/strict');
const { test } = require('node:test');
const { planOrdinaryImport } = require('./plan-ordinary-import.cjs');

const languages = ['sv', 'en', 'sr', 'de', 'es', 'zh-Hans', 'ja', 'ko', 'fr'];
const languageVariants = Object.fromEntries(languages.map(language => [language, {
  locale: language, name: language, alphabet: 'ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ',
}]));
const category = { id: 'animals', labels: Object.fromEntries(languages.map(language => [language, 'Animals'])) };
const row = (entryId, word, extra = {}) => ({
  entryId, conceptId: entryId, displayWord: word, acceptedAnswers: [word], language: 'sv', inputAlphabetId: 'sv',
  categoryIds: ['animals'], difficulty: 'easy', partOfSpeech: 'noun', exerciseType: 'vocabulary',
  hint: 'Ett djur som lever på land.', vagueHint: 'Det går att hitta spår av djuret.', reviewStatus: 'published', ...extra,
});
const bank = entries => ({ schemaVersion: 1, packageId: 'ordinary-import-test', revision: 4, languageVariants, categories: [category], entries });
const base = bank([row('legacy.sv.0016', 'ELEFANT')]);

test('dry run stages additions without modifying base or approving rows', () => {
  const incoming = bank([row('incoming.sv.fox', 'RÄV')]);
  const plan = planOrdinaryImport(base, incoming);
  assert.deepEqual(plan.rejected, []);
  assert.equal(base.entries.length, 1);
  assert.equal(base.revision, 4);
  assert.equal(incoming.entries[0].reviewStatus, 'published');
  assert.equal(plan.candidate.entries.at(-1).reviewStatus, 'draft');
  assert.equal(plan.candidate.revision, 5);
  const repeated = planOrdinaryImport(plan.candidate, incoming);
  assert.deepEqual(repeated.changes, []);
  assert.equal(repeated.candidate, plan.candidate);
});

test('published row stays published and meaningful divergence becomes a rejection', () => {
  const exact = planOrdinaryImport(base, bank([{ ...base.entries[0], reviewStatus: 'draft' }]));
  assert.deepEqual(exact.unchanged, ['legacy.sv.0016']);
  assert.equal(exact.candidate.entries[0].reviewStatus, 'published');
  const changed = planOrdinaryImport(base, bank([{ ...base.entries[0], hint: 'En annan betydelse.' }]));
  assert.equal(changed.candidate, null);
  assert.equal(changed.rejected[0].id, 'legacy.sv.0016');
  assert.equal(changed.rejected[0].before.hint, base.entries[0].hint);
  assert.equal(changed.rejected[0].incoming.hint, 'En annan betydelse.');
});

test('reports duplicate stable IDs and answers and preserves separate formats', () => {
  const duplicate = row('incoming.sv.fox', 'RÄV');
  assert.ok(planOrdinaryImport(base, bank([duplicate, duplicate])).rejected.some(issue => issue.field === 'entryId'));
  assert.ok(planOrdinaryImport(base, bank([row('incoming.sv.same', 'ELEFANT')])).rejected.some(issue => issue.field === 'acceptedAnswers'));
  const practice = row('incoming.sv.practice', 'RÄVAR', { exerciseType: 'grammar-completion' });
  assert.ok(planOrdinaryImport(base, bank([practice])).rejected.some(issue => issue.field === 'exerciseType'));
});

test('preserves new clue sets and validates references to an existing published peer', () => {
  const peer = row('legacy.en.0016', 'ELEPHANT', { language: 'en', inputAlphabetId: 'en' });
  const old = bank([...base.entries, peer]);
  const incoming = bank([row('incoming.sv.fox', 'RÄV', { translationEntryIds: { en: peer.entryId } })]);
  incoming.categories = [];
  incoming.clueSets = { retained: Object.fromEntries(languages.map(language => [language, { hint: 'Direct', vagueHint: 'Indirect' }])) };
  const plan = planOrdinaryImport(old, incoming);
  assert.deepEqual(plan.rejected, []);
  assert.deepEqual(plan.candidate.clueSets, incoming.clueSets);
  assert.equal(plan.candidate.entries.at(-1).translationEntryIds.en, peer.entryId);
  assert.deepEqual(plan.candidate.categories, [category]);
});

test('reports stale base, missing vague clue and invalid clue metadata', () => {
  const entry = row('incoming.sv.fox', 'RÄV');
  assert.ok(planOrdinaryImport(base, { ...bank([entry]), baseRevision: 3 }).rejected.some(issue => issue.field === 'baseRevision'));
  assert.ok(planOrdinaryImport(base, bank([{ ...entry, vagueHint: undefined }])).rejected.some(issue => issue.field === 'clues'));
  assert.ok(planOrdinaryImport(base, { ...bank([entry]), clueSets: [] }).rejected.some(issue => issue.field === 'clueSets'));
});

test('sorts additions by stable ID regardless of incoming order', () => {
  const fox = row('incoming.sv.fox', 'RÄV');
  const hare = row('incoming.sv.hare', 'HARE');
  const forward = planOrdinaryImport(base, bank([fox, hare]));
  const reverse = planOrdinaryImport(base, bank([hare, fox]));
  assert.deepEqual(forward.rejected, []);
  assert.deepEqual(forward, reverse);
  assert.deepEqual(forward.changes.map(change => change.id), [fox.entryId, hare.entryId]);
});

test('validates against reviewed clue sets without adding build metadata to the raw catalogue', () => {
  const meaning = Object.fromEntries(languages.map(language => [language, { hint: 'Direct', vagueHint: 'Indirect' }]));
  const grammar = row('grammar.sv.reviewed', 'OCH', {
    supportClueKey: 'reviewed', exerciseType: 'grammar-completion', exercisePrompt: 'Jag läser ___ skriver.',
  });
  const existing = base.entries[0];
  const raw = bank([existing, grammar]);
  const input = bank([existing]);
  assert.ok(planOrdinaryImport(raw, input).rejected.some(issue => issue.field === 'supportClueKey'));
  const context = { reviewedClueSets: { reviewed: meaning } };
  const duplicate = planOrdinaryImport(raw, { ...input, clueSets: { reviewed: meaning } }, context);
  assert.deepEqual(duplicate.unchanged, [existing.entryId]);
  assert.deepEqual(duplicate.changes, []);
  assert.equal(duplicate.candidate, raw);
  const conflict = planOrdinaryImport(raw, { ...input, clueSets: { reviewed: {
    ...meaning, sv: { hint: 'Changed clue', vagueHint: 'Unchanged indirect' },
  } } }, context);
  assert.ok(conflict.rejected.some(issue => issue.id === 'reviewed'));
});
