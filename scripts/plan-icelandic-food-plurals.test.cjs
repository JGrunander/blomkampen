const assert = require('node:assert/strict');
const test = require('node:test');
const { candidateAnswerMatches } = require('./icelandic-source-01.cjs');
const { planFoodPlurals, readFoodPluralInputs } = require('./plan-icelandic-food-plurals.cjs');

const input = readFoodPluralInputs();
const plan = planFoodPlurals(input);
const grapes = plan.additions.find(item => item.sourceId === 'is.ordinary.24.09');

test('plans eleven already authored grammar rows and reports the other seven', () => {
  assert.equal(plan.additions.length, 11);
  assert.deepEqual(plan.rejected.map(row => row.sourceId), ['01', '03', '06', '12', '14', '15', '16'].map(n => 'is.ordinary.24.' + n));
  assert.match(plan.rejected[0].reason, /is\.grammar\.10\.04/);
  assert.equal(new Set(plan.additions.map(item => item.after.entryId)).size, 11);
  assert.equal(plan.additions.reduce((sum, item) => sum + Object.keys(item.after.pairs).length, 0), 143);
  assert(plan.additions.every(item => item.before === null && item.after.exerciseType === 'grammar-completion'));
  assert.equal(plan.dryRun, true);
});

test('preserves the prior grape ID and never shows the invariant answer', () => {
  const { after } = grapes;
  assert.equal(after.entryId, 'is.grammar.205.02');
  assert.equal(after.baseEntryId, 'is.ordinary.09.07');
  assert.equal(after.context, 'Tvö ___ losnuðu úr klasanum.');
  assert.deepEqual(after.acceptedAnswers, ['VÍNBER']);
  for (const pair of Object.values(after.pairs)) {
    assert(Object.values(pair).every(clue => clue.includes(after.context) && !/vínber/iu.test(clue)));
  }
  const fixture = { entries: [after], languageDefinition: input.vocabulary.languageDefinition };
  assert(candidateAnswerMatches(fixture, after.entryId, 'vínber'.normalize('NFD')));
  assert(!candidateAnswerMatches(fixture, after.entryId, 'vinber'));
});

test('keeps stable results in any source order and finds already staged rows', () => {
  const reordered = { ...input, rows: input.rows.toReversed() };
  assert.deepEqual(planFoodPlurals(reordered), plan);
  const applied = planFoodPlurals(reordered, plan.additions.map(item => item.after));
  assert.deepEqual(applied.additions, []);
  assert.equal(applied.unchanged.length, 11);
  assert.deepEqual(applied.rejected, plan.rejected);
});

test('isolates duplicate source IDs and changed target rows', () => {
  const source = input.rows.find(row => row.entryId === grapes.sourceId);
  const target = { ...grapes.after, context: 'Tvö ___ eru eftir í klasanum.' };
  const duplicate = planFoodPlurals({ ...input, rows: [...input.rows, source] });
  assert.equal(duplicate.additions.length, 10);
  assert(duplicate.rejected.some(row => row.sourceId === grapes.sourceId && /Duplicate source/.test(row.reason)));
  const conflict = planFoodPlurals(input, [target]);
  assert.equal(conflict.additions.length, 10);
  assert(conflict.rejected.some(row => row.sourceId === grapes.sourceId && /already exists/.test(row.reason)));
});

test('rejects a wrong facit or mismatched clue sidecar without dropping the rest', () => {
  const forms = input.forms.map(row => row.entryId === grapes.sourceId ? {
    ...row, forms: { ...row.forms, Fleirtala: ['epli'] },
  } : row);
  const wrongForm = planFoodPlurals({ ...input, forms });
  assert.equal(wrongForm.additions.length, 10);
  assert(wrongForm.rejected.some(row => row.sourceId === grapes.sourceId && /Facit disagrees/.test(row.reason)));
  const supplements = input.supplements.map(group => group.map(row => row.sourceEntryId === grapes.sourceId ? { ...row, singular: 'EPLI' } : row));
  const wrongSidecar = planFoodPlurals({ ...input, supplements });
  assert.equal(wrongSidecar.additions.length, 10);
  assert(wrongSidecar.rejected.some(row => row.sourceId === grapes.sourceId && /sidecar refers/.test(row.reason)));
});
