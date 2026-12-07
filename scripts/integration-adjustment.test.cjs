const test = require('node:test');
const assert = require('node:assert/strict');
const {analyzeIntegration, classifyFile} = require('./integration-adjustment.cjs');

const SHA = {
  base: '1111111111111111111111111111111111111111',
  head: '2222222222222222222222222222222222222222',
  observed: '3333333333333333333333333333333333333333',
  current: '4444444444444444444444444444444444444444',
};

function fixture(overrides = {}) {
  const value = {
    schemaVersion: 1,
    owner: '16',
    blockId: 'is-grammar-10',
    candidate: {
      baseSha: SHA.base,
      headSha: SHA.head,
      files: ['content/source/icelandic-10.json', 'scripts/icelandic-runtime.cjs'],
      dependencies: ['src/content/catalog/meta.json'],
    },
    main: {
      observedSha: SHA.observed,
      currentSha: SHA.observed,
      changedFilesSinceBase: [],
    },
    expectedManifest: {ids: ['is.grammar.10.01', 'is.grammar.10.02'], net: 2},
    observedCandidateIds: ['is.grammar.10.01', 'is.grammar.10.02'],
    requiredChecks: ['content', 'production'],
    tests: [
      {id: 'content', sha: SHA.head, status: 'success'},
      {id: 'production', sha: SHA.head, status: 'success'},
    ],
  };
  return {
    ...value,
    ...overrides,
    candidate: {...value.candidate, ...overrides.candidate},
    main: {...value.main, ...overrides.main},
    expectedManifest: {...value.expectedManifest, ...overrides.expectedManifest},
  };
}

test('classifies shared change areas deterministically', () => {
  assert.equal(classifyFile('content/source/icelandic-10.json'), 'content');
  assert.equal(classifyFile('src/components/HangmanGame.tsx'), 'layout');
  assert.equal(classifyFile('scripts/import-content.cjs'), 'runtime');
  assert.equal(classifyFile('e2e/icelandic.spec.ts'), 'test-contract');
});

test('a simultaneous manual layout change keeps an independent content block moving', () => {
  const result = analyzeIntegration(fixture({
    main: {
      currentSha: SHA.current,
      changedFilesSinceBase: ['src/components/WholeGameSearch.tsx', 'src/components/HangmanGame.tsx'],
    },
  }));
  assert.equal(result.action, 'rebase-and-retest');
  assert.equal(result.parked, null);
  assert.deepEqual(result.conflicts.overlapFiles, []);
  assert.deepEqual(result.independentFiles, ['content/source/icelandic-10.json', 'scripts/icelandic-runtime.cjs']);
  assert.deepEqual(result.checks.reusable, []);
});

test('expected net comes from the approved manifest and never from a larger observed count', () => {
  const result = analyzeIntegration(fixture({
    observedCandidateIds: ['is.grammar.10.01', 'is.grammar.10.02', 'is.grammar.10.99'],
  }));
  assert.equal(result.expected.net, 2);
  assert.equal(result.expected.source, 'independent-approved-manifest');
  assert.equal(result.observed.net, 3);
  assert.deepEqual(result.observed.unexpectedIds, ['is.grammar.10.99']);
  assert.equal(result.action, 'block-regression');
});

test('an exact file conflict parks only the owned block with a concrete resume condition', () => {
  const result = analyzeIntegration(fixture({
    main: {
      changedFilesSinceBase: ['content/source/icelandic-10.json'],
    },
  }));
  assert.equal(result.action, 'park-block');
  assert.equal(result.parked.blockId, 'is-grammar-10');
  assert.equal(result.parked.owner, '16');
  assert.match(result.parked.resumeWhen, /Rebase/);
  assert.deepEqual(result.independentFiles, ['scripts/icelandic-runtime.cjs']);
});

test('a new main during testing invalidates otherwise green exact-head evidence', () => {
  const result = analyzeIntegration(fixture({
    main: {currentSha: SHA.current},
  }));
  assert.equal(result.action, 'rebase-and-retest');
  assert(result.reasons.includes('main-moved'));
  assert.deepEqual(result.checks.reusable, []);
});

test('a changed dependency requires rebase and retest without inventing a conflict', () => {
  const result = analyzeIntegration(fixture({
    main: {
      currentSha: SHA.current,
      changedFilesSinceBase: ['src/content/catalog/meta.json'],
    },
  }));
  assert.equal(result.action, 'rebase-and-retest');
  assert.deepEqual(result.conflicts.changedDependencies, ['src/content/catalog/meta.json']);
  assert.deepEqual(result.conflicts.overlapFiles, []);
  assert.equal(result.parked, null);
});

test('a real regression is blocked and expectations are not lowered', () => {
  const result = analyzeIntegration(fixture({
    observedCandidateIds: ['is.grammar.10.01'],
    tests: [
      {id: 'content', sha: SHA.head, status: 'success'},
      {id: 'production', sha: SHA.head, status: 'failure'},
    ],
  }));
  assert.equal(result.action, 'block-regression');
  assert.deepEqual(result.observed.missingIds, ['is.grammar.10.02']);
  assert.deepEqual(result.checks.failed, ['production']);
  assert.equal(result.expected.net, 2);
  assert.match(result.parked.resumeWhen, /do not lower expectations/);
});

test('unchanged dependencies and complete exact-head evidence are reusable', () => {
  const result = analyzeIntegration(fixture());
  assert.equal(result.action, 'integrate');
  assert.deepEqual(result.checks.reusable, ['content', 'production']);
  assert.equal(result.parked, null);
});

test('waiting required checks prevent integration without reporting a failure', () => {
  const result = analyzeIntegration(fixture({tests: [
    {id: 'content', sha: SHA.head, status: 'queued'},
    {id: 'production', sha: SHA.head, status: 'in_progress'},
  ]}));
  assert.equal(result.action, 'await-checks');
  assert.deepEqual(result.reasons, ['required-check-pending']);
  assert.deepEqual(result.checks.pending, ['content', 'production']);
  assert.deepEqual(result.checks.failed, []);
  assert.deepEqual(result.checks.reusable, []);
  assert.equal(result.parked, null);
});

test('waiting checks on an older SHA still require a fresh candidate check', () => {
  const result = analyzeIntegration(fixture({tests: [
    {id: 'content', sha: SHA.head, status: 'success'},
    {id: 'production', sha: SHA.base, status: 'in_progress'},
  ]}));
  assert.equal(result.action, 'rebase-and-retest');
  assert.deepEqual(result.checks.stale, ['production']);
  assert.deepEqual(result.checks.reusable, []);
});

test('waiting does not hide a different required check failure', () => {
  const result = analyzeIntegration(fixture({tests: [
    {id: 'content', sha: SHA.head, status: 'queued'},
    {id: 'production', sha: SHA.head, status: 'failure'},
  ]}));
  assert.equal(result.action, 'block-regression');
  assert.deepEqual(result.checks.pending, ['content']);
  assert.deepEqual(result.checks.failed, ['production']);
  assert.deepEqual(result.checks.reusable, []);
});

test('rejects duplicate or outcome-shaped expected manifests', () => {
  assert.throws(() => analyzeIntegration(fixture({
    expectedManifest: {ids: ['is.grammar.10.01', 'is.grammar.10.01'], net: 2},
  })), /unique/);
  assert.throws(() => analyzeIntegration(fixture({
    expectedManifest: {ids: ['is.grammar.10.01'], net: 2},
  })), /must match/);
});
