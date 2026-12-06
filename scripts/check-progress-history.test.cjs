const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { progressFor, assertRunMatches } = require('./build-progress.cjs');
const { checkProgressHistory } = require('./check-progress-history.cjs');
const root = path.resolve(__dirname, '..');
const history = JSON.parse(fs.readFileSync(path.join(root, 'docs/content-review/overview-runs.json'), 'utf8'));
const work = JSON.parse(fs.readFileSync(path.join(root, 'docs/content-review/current-workstream.json'), 'utf8'));
const sample = { id: 'guard-fixture', date: '2026-11-17T00:00:00Z', language: 'en-AU', workstream: 'sound-play', newEntries: 0, reviewedPairs: 0, publishedEntries: null,
  outcome: 'Source review', summary: 'No activation', remaining: 'Device tests', baseTasks: null, variants: null, counterScope: 'Runtime totals unmeasured; source review only.' };

test('the complete saved history passes without mutation', () => {
  const before = JSON.stringify(history);
  assert.doesNotThrow(() => progressFor(work, history));
  assert.equal(JSON.stringify(history), before);
  assert.equal(checkProgressHistory(root).soundRows, history.filter(row => row.workstream === 'sound-play').length);
});
test('validates the Icelandic ordinary checkpoint against the built pilot bank', () => {
  const checkpoint = { id: 'ice', language: 'is', workstream: 'icelandic-ordinary-pilot', publishedEntries: 2 };
  const work = { languageContinuation: { current: 'is', latestCheckpoint: checkpoint.id } };
  const catalogue = { entries: [{ language: 'sv' }] };
  const pilot = [{ entryId: 'is.word' }, { entryId: 'is.grammar' }];
  assert.doesNotThrow(() => assertRunMatches(work, [checkpoint], catalogue, pilot));
  assert.throws(() => assertRunMatches(work, [checkpoint], catalogue), /byggda isländska ordspelsbanken/);
  assert.throws(() => assertRunMatches(work, [{ ...checkpoint, publishedEntries: 0 }], catalogue, pilot), /antal stämmer inte/);
  const source = { ...checkpoint, workstream: 'ordinary-source', publishedEntries: 0 };
  assert.doesNotThrow(() => assertRunMatches(work, [source], catalogue, pilot));
});
test('the repeat-cue checkpoint preserves reviewed task counts without inventing runtime totals', () => {
  const row = history.find(row => row.id === 'soundPlayEnAURepeatCue23QA');
  assert.equal(row.baseTasks, null); assert.equal(row.variants, null);
  assert.equal(row.checkedByMoment.oddOnset, 261);
  assert.equal(row.baseTasksAdded, 0); assert.equal(row.newEntries, 0); assert.equal(row.reviewedPairs, 0);
  assert.equal(row.testsExecuted, false); assert.equal(row.actualAudioVerified, false);
  assert.match(row.counterScope, /mättes inte/);
});
test('the regional provenance checkpoint documents its unmeasured runtime count', () => {
  const row = history.find(row => row.id === 'soundPlayEnAU36SourceProvenanceQA');
  assert.equal(row.baseTasks, null); assert.equal(row.variants, 0);
  assert.equal(row.sourceBaseIdentitiesReviewed, 34); assert.equal(row.regionalLedgerRecordsChecked, 68);
  assert.equal(row.regionAcceptedBaseTasks, 0); assert.equal(row.complete, false);
  assert.match(row.counterScope, /mättes inte/);
});
test('documented unknown totals remain valid', () => {
  assert.doesNotThrow(() => progressFor({}, [sample]));
});
for (const key of ['baseTasks', 'variants']) {
  for (const value of [undefined, -1, 1.5, '0']) {
    test(`rejects invalid ${key}: ${String(value)}`, () => {
      assert.throws(() => progressFor({}, [{ ...sample, [key]: value }]), /grunduppgifter\/varianter/);
    });
  }
}
for (const scope of [undefined, '', '   ']) {
  test(`rejects unknown totals without explicit scope: ${JSON.stringify(scope)}`, () => {
    assert.throws(() => progressFor({}, [{ ...sample, counterScope: scope }]), /grunduppgifter\/varianter/);
  });
}
test('zero measured totals are accepted without claiming new catalogue content', () => {
  assert.doesNotThrow(() => progressFor({}, [{ ...sample, baseTasks: 0, variants: 0, counterScope: undefined }]));
  assert.throws(() => progressFor({}, [{ ...sample, newEntries: 1 }]), /newEntries:0/);
  assert.throws(() => progressFor({}, [{ ...sample, reviewedPairs: 1 }]), /reviewedPairs:0/);
});
test('reports all malformed sound rows together rather than failing one build per row', () => {
  const broken = [
    { ...sample, id: 'missing-counts', baseTasks: undefined, variants: undefined },
    { ...sample, id: 'missing-scope', counterScope: undefined },
  ];
  assert.throws(() => progressFor({}, broken), error => error.message.includes('missing-counts') && error.message.includes('missing-scope'));
});
test('CLI rejects a bad history before compilation and leaves its files untouched', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'blomkampen-progress-'));
  try {
    const dir = path.join(temp, 'docs/content-review'); fs.mkdirSync(dir, { recursive: true });
    const historyPath = path.join(dir, 'overview-runs.json');
    const source = JSON.stringify([{ ...sample, baseTasks: undefined, variants: undefined }]);
    fs.writeFileSync(historyPath, source);
    fs.writeFileSync(path.join(dir, 'current-workstream.json'), '{}');
    const result = spawnSync(process.execPath, [path.join(__dirname, 'check-progress-history.cjs'), temp], { encoding: 'utf8' });
    assert.equal(result.status, 1); assert.match(result.stderr, /guard-fixture/);
    assert.equal(fs.readFileSync(historyPath, 'utf8'), source);
  } finally { fs.rmSync(temp, { recursive: true, force: true }); }
});
