const assert = require('node:assert/strict');
const test = require('node:test');
const load = require('./load-content-module.cjs');
const { planIcelandicOrdinaryImport } = require('./plan-icelandic-ordinary-import.cjs');
const selection = require('../docs/content-review/icelandic-ordinary-pilot-ids.json');
const catalogue = require('../src/content/published.json');
const { equivalentEntry, exerciseHint } = load('src/content/exercises.ts');

const sources = [
  { sourcePath: 'content/source/icelandic-01.json', rows: require('../content/source/icelandic-01.json').rows },
  { sourcePath: 'content/source/icelandic-02.json', rows: require('../content/source/icelandic-02.json').rows },
];
const swedishIds = [
  'legacy.sv.0011', 'legacy.sv.0007', 'legacy.sv.0087', 'legacy.sv.0095',
  'legacy.sv.0183', 'legacy.sv.0142', 'legacy.sv.0233', 'legacy.sv.0232',
];

test('the eight Icelandic pilot IDs retain their Swedish peers and both clue directions', () => {
  const proposal = planIcelandicOrdinaryImport(catalogue, sources, selection);
  assert.deepEqual(proposal.rejected, []);
  const added = new Map(proposal.additions.map(({ entryId, after }) => [entryId, after]));
  const baseline = new Map(catalogue.entries.map(entry => [entry.entryId, entry]));
  const pilot = selection.map(id => added.get(id) ?? baseline.get(id));
  assert.deepEqual(pilot.map(entry => entry.entryId), selection);
  assert.deepEqual(pilot.map(entry => entry.translationEntryIds.sv), swedishIds);
  assert.ok(proposal.additions.every(({ after }) => after.reviewStatus === 'draft'));
  assert.ok(pilot.every(entry => entry.difficulty === 'easy'));

  const changes = new Map(proposal.clueChanges.map(({ entryId, after }) => [entryId, after]));
  const applied = {
    ...catalogue,
    entries: [...catalogue.entries, ...added.values()].map(entry => changes.has(entry.entryId)
      ? { ...entry, hintTranslations: { ...entry.hintTranslations, is: changes.get(entry.entryId) } }
      : entry),
  };
  const repeat = planIcelandicOrdinaryImport(applied, [...sources].reverse(), [...selection].reverse());
  assert.deepEqual(repeat.rejected, []);
  assert.deepEqual(repeat.additions, []);
  assert.deepEqual(repeat.clueChanges, []);
  assert.deepEqual(repeat.unchanged, selection);

  // Only the in-memory lookup fixture marks the Icelandic entries as published.
  const lookup = {
    ...applied,
    entries: applied.entries.map(entry => selection.includes(entry.entryId)
      ? { ...entry, reviewStatus: 'published' }
      : entry),
  };
  const lookupById = new Map(lookup.entries.map(entry => [entry.entryId, entry]));
  const sourceById = new Map(sources.flatMap(source => source.rows).map(row => [row.entryId, row]));
  for (const [index, id] of selection.entries()) {
    const source = sourceById.get(id);
    const icelandic = lookupById.get(id);
    const swedish = lookupById.get(swedishIds[index]);
    assert.deepEqual(icelandic.acceptedAnswers, source.acceptedAnswers, id);
    assert.equal(swedish.conceptId, source.conceptId, id);
    assert.equal(equivalentEntry(lookup, icelandic, 'sv')?.entryId, swedish.entryId, id);
    assert.equal(equivalentEntry(lookup, swedish, 'is')?.entryId, id);
    assert.deepEqual(exerciseHint(lookup, icelandic, 'sv'), source.hintTranslations.sv, id);
    assert.deepEqual(exerciseHint(lookup, swedish, 'is'), { hint: source.hint, vagueHint: source.vagueHint }, id);
  }
});
