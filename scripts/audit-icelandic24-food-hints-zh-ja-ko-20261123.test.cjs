const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const draft = require('../content/source/icelandic24-food-hints-zh-ja-ko-20261123.json');
const expected = [
  [100, 'content/source/icelandic-24-food-plurals-20261122.json', '29800acaedc7f9f1e30165516947b3fdbcf5c06f'],
  [104, 'content/source/icelandic24-food-hints-nb-de-es-20261122.json', '43af29087bc293d7704b2307e4d55bc9781cee65'],
  [106, 'content/source/icelandic24-food-hints-sr-fr-fi-da-20261123.json', 'd8b2e7fe3f0a37fb3234eee00d52b72dc528eab2'],
];
const read = (pr, file) => JSON.parse(fs.readFileSync(process.env.BLOMKAMPEN_FOOD_BASELINES
  ? path.join(process.env.BLOMKAMPEN_FOOD_BASELINES, pr + '.json')
  : path.join(__dirname, '..', file), 'utf8'));
const [root, western, extended] = expected.map(([pr, file]) => read(pr, file));
const scripts = { 'zh-Hans': /\p{Script=Han}/u, ja: /[\p{Script=Hiragana}\p{Script=Katakana}]/u, ko: /\p{Script=Hangul}/u };

function validateRow(row, orig, previous, seen) {
  assert.equal(row.sourceEntryId, orig.entryId);
  assert.equal(row.conceptId, orig.conceptId);
  assert.equal(row.singular, orig.singular);
  assert.equal(row.plural, orig.displayWord);
  assert.equal(row.exerciseType, orig.exerciseType);
  assert.deepEqual(Object.keys(row.hints).sort(), Object.keys(scripts).sort());
  assert(previous.every(stage => stage.conceptId === orig.conceptId && stage.singular === orig.singular && stage.plural === orig.displayWord));
  const priorLocales = new Set([...Object.keys(orig.hints), ...previous.flatMap(stage => Object.keys(stage.hints))]);
  assert.equal(priorLocales.size, 10);
  for (const [locale, pair] of Object.entries(row.hints)) {
    assert(!priorLocales.has(locale));
    assert.deepEqual(Object.keys(pair).sort(), ['direct', 'vague']);
    for (const clue of [pair.direct, pair.vague]) {
      assert.equal(clue, clue.normalize('NFC').trim());
      assert.match(clue, scripts[locale]);
      assert(!/[\p{Script=Latin}]/u.test(clue), 'Latin spill or Icelandic answer');
      assert(!seen.has(clue));
      seen.add(clue);
    }
  }
}

test('pins all three sources and contains unactivated translations only', () => {
  assert.deepEqual(draft.sources.map(x => [x.pr, x.path, x.blobSha]), expected);
  assert.equal(draft.rows.length, 18);
  assert.equal(new Set(draft.rows.map(x => x.sourceEntryId)).size, 18);
  assert.equal(new Set(draft.rows.map(x => x.conceptId)).size, 18);
  assert.deepEqual([draft.newSourceExercises, draft.newPlayableEntries, draft.newPublishedEntries], [0, 0, 0]);
  assert.deepEqual(draft.hintPairsByLocale, { 'zh-Hans': 18, ja: 18, ko: 18 });
  assert.deepEqual(draft.remainingHintLocales, []);
});
const previousFor = id => [western, extended].map(stage => stage.rows.find(row => row.sourceEntryId === id));
const seen = new Set();
for (const [index, row] of draft.rows.entries()) {
  test(row.sourceEntryId + ' matches parent and adds exactly three clean pairs', () => {
    const sourceRow = root.rows[index];
    validateRow(row, sourceRow, previousFor(sourceRow.entryId), seen);
  });
}
test('makes 54 new pairs and 108 distinct formulations across 18 entries', () => {
  assert.equal(seen.size, 108);
  assert.equal(draft.newHintPairs, seen.size / 2);
  assert.equal(draft.newHintFormulations, seen.size);
});
for (const [name, change] of [
  ['mislinked concept', row => { row.conceptId += '-other'; }],
  ['Icelandic answer in translated clue', row => { row.hints.ja.direct += ' EPLI'; }],
  ['same direct and vague text', row => { row.hints.ko.vague = row.hints.ko.direct; }],
  ['missing target locale', row => { delete row.hints['zh-Hans']; }],
  ['overwritten existing locale', row => { row.hints.fr = row.hints.ja; }],
]) {
  test('rejects ' + name, () => {
    const row = structuredClone(draft.rows[0]);
    change(row);
    assert.throws(() => validateRow(row, root.rows[0], previousFor(root.rows[0].entryId), new Set()));
  });
}
const rootWithCorrections = require('../content/source/icelandic-24-food-plurals-20261122.json');
const corrections = require('../docs/content-review/icelandic24-food-invariant-plural-prompt-corrections-20261123.json');
const originalPrompts = structuredClone(rootWithCorrections);
for (const change of corrections.changes) {
  const row = originalPrompts.rows.find(entry => entry.entryId === change.entryId);
  assert.equal(row.conceptId, change.conceptId);
  assert.deepEqual(row.prompt, change.replacementPrompt);
  row.prompt = change.expectedPrompt;
}

test('the installed source masks every accepted answer in all prompts', () => {
  for (const row of rootWithCorrections.rows) {
    for (const prompt of Object.values(row.prompt)) {
      const tokens = prompt.toLocaleUpperCase('is-IS').match(/[\p{L}\p{M}]+/gu) ?? [];
      assert(!row.acceptedAnswers.some(answer => tokens.includes(answer)), row.entryId);
    }
  }
});

function previewPromptCorrections(base, changes) {
  const repaired = structuredClone(base);
  for (const { entryId, conceptId, expectedPrompt, replacementPrompt } of changes) {
    const matchingRows = repaired.rows.filter(row => row.entryId === entryId);
    assert.equal(matchingRows.length, 1);
    const [row] = matchingRows;
    assert.equal(row.conceptId, conceptId);
    assert.deepEqual(row.prompt, expectedPrompt, 'Parent prompt has changed');
    assert.deepEqual(Object.keys(replacementPrompt), Object.keys(expectedPrompt));
    for (const [locale, prompt] of Object.entries(replacementPrompt)) {
      assert.equal(prompt.match(/___/gu)?.length, 1);
      assert.match(prompt, new RegExp({ is: 'Tvö ___', sv: 'Två ___', en: 'Two ___' }[locale]));
      const tokens = prompt.toLocaleUpperCase('is-IS').match(/[\p{L}\p{M}]+/gu) ?? [];
      assert(!row.acceptedAnswers.some(answer => tokens.includes(answer.toLocaleUpperCase('is-IS'))));
    }
    row.prompt = replacementPrompt;
  }
  return repaired;
}
test('replaces only the six revealing prompts and preserves all answers', () => {
  assert.equal(corrections.stage, 'draft-not-runtime');
  assert.equal(corrections.sourceBlobSha, expected[0][2]);
  const repaired = previewPromptCorrections(originalPrompts, corrections.changes);
  assert.deepEqual(repaired, rootWithCorrections);
  const affected = new Set(corrections.changes.map(change => change.entryId));
  assert.deepEqual([...affected], ['is.ordinary.24.01', 'is.ordinary.24.09']);
  assert.equal(corrections.changes.flatMap(change => Object.values(change.replacementPrompt)).length, 6);
  for (const [index, row] of repaired.rows.entries()) {
    const previous = originalPrompts.rows[index];
    if (!affected.has(row.entryId)) assert.deepEqual(row, previous);
    else {
      assert.notDeepEqual(row.prompt, previous.prompt);
      assert.deepEqual({ ...row, prompt: previous.prompt }, previous);
    }
  }
});
test('refuses to write over a newer prompt', () => {
  const changed = structuredClone(originalPrompts);
  changed.rows[0].prompt.sv = 'Nyare fråga';
  assert.throws(() => previewPromptCorrections(changed, corrections.changes), /Parent prompt has changed/);
});
test('refuses reintroducing a plural answer into a replacement prompt', () => {
  const changes = structuredClone(corrections.changes);
  changes[0].replacementPrompt.is += ' EPLI';
  assert.throws(() => previewPromptCorrections(originalPrompts, changes));
});
