const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');

const CATEGORY_RULES = [
  ['test-contract', path => path.startsWith('.github/workflows/') || path.startsWith('e2e/') || /(^|\/)(test|tests)\//.test(path) || /\.(test|spec)\./.test(path)],
  ['content', path => path.startsWith('content/') || path.startsWith('src/content/catalog/') || /word-levels|published|source/.test(path)],
  ['layout', path => /\.(css|scss)$/.test(path) || path.startsWith('src/components/') || path.startsWith('src/pages/')],
  ['runtime', path => path.startsWith('src/') || path.startsWith('scripts/')],
  ['reporting', path => path.startsWith('docs/content-review/') || /overview|progress/i.test(path)],
  ['configuration', path => /(^|\/)(package-lock\.json|package\.json|tsconfig|vite|playwright)/.test(path)],
];
const PENDING_CHECK_STATUSES = new Set(['queued', 'in_progress', 'requested', 'waiting', 'pending']);

const unique = values => [...new Set(values ?? [])].sort();

function classifyFile(path) {
  return CATEGORY_RULES.find(([, match]) => match(path))?.[0] ?? 'other';
}

function assertSha(value, label) {
  assert.equal(typeof value, 'string', label);
  assert(/^[0-9a-f]{7,40}$/.test(value), label);
}

function analyzeIntegration(input) {
  assert.equal(input.schemaVersion, 1, 'Unsupported integration schema');
  assert(['16', '46'].includes(input.owner), 'Owner must be 16 or 46');
  assert(input.blockId, 'blockId is required');
  assertSha(input.candidate.baseSha, 'candidate.baseSha');
  assertSha(input.candidate.headSha, 'candidate.headSha');
  assertSha(input.main.observedSha, 'main.observedSha');
  assertSha(input.main.currentSha, 'main.currentSha');

  const candidateFiles = unique(input.candidate.files);
  const dependencyFiles = unique(input.candidate.dependencies);
  const mainChanges = unique(input.main.changedFilesSinceBase);
  const requiredChecks = unique(input.requiredChecks);
  assert(candidateFiles.length, 'At least one candidate file is required');

  const approvedIds = unique(input.expectedManifest?.ids);
  const expectedNet = input.expectedManifest?.net;
  assert(Number.isInteger(expectedNet) && expectedNet >= 0, 'expectedManifest.net must be a non-negative integer');
  assert.equal(approvedIds.length, input.expectedManifest.ids.length, 'Approved IDs must be unique');
  assert.equal(approvedIds.length, expectedNet, 'Expected net must match the independent approved ID manifest');

  const observedIds = unique(input.observedCandidateIds);
  const missingIds = approvedIds.filter(id => !observedIds.includes(id));
  const unexpectedIds = observedIds.filter(id => !approvedIds.includes(id));

  const overlapFiles = candidateFiles.filter(path => mainChanges.includes(path));
  const changedDependencies = dependencyFiles.filter(path => mainChanges.includes(path));
  const mainMoved = input.main.currentSha !== input.main.observedSha;

  const checks = new Map((input.tests ?? []).map(test => [test.id, test]));
  const missingChecks = requiredChecks.filter(id => !checks.has(id));
  const pendingChecks = requiredChecks.filter(id => PENDING_CHECK_STATUSES.has(checks.get(id)?.status));
  const failedChecks = requiredChecks.filter(id =>
    checks.has(id) && checks.get(id).status !== 'success' && !pendingChecks.includes(id)
  );
  const staleChecks = requiredChecks.filter(id => checks.has(id) && checks.get(id).sha !== input.candidate.headSha);

  const regression = missingIds.length > 0 || unexpectedIds.length > 0 || missingChecks.length > 0 || failedChecks.length > 0;
  let action = 'integrate';
  if (regression) action = 'block-regression';
  else if (overlapFiles.length) action = 'park-block';
  else if (mainMoved || changedDependencies.length || staleChecks.length) action = 'rebase-and-retest';
  else if (pendingChecks.length) action = 'await-checks';

  const canReuseTests = action === 'integrate' && !mainMoved && changedDependencies.length === 0 && overlapFiles.length === 0;
  const reusableChecks = canReuseTests
    ? requiredChecks.filter(id => checks.get(id)?.status === 'success' && checks.get(id)?.sha === input.candidate.headSha)
    : [];

  const reasons = [];
  if (mainMoved) reasons.push('main-moved');
  if (overlapFiles.length) reasons.push('file-conflict');
  if (changedDependencies.length) reasons.push('dependency-changed');
  if (staleChecks.length) reasons.push('test-sha-stale');
  if (missingChecks.length) reasons.push('required-check-missing');
  if (pendingChecks.length) reasons.push('required-check-pending');
  if (failedChecks.length) reasons.push('required-check-failed');
  if (missingIds.length) reasons.push('approved-id-missing');
  if (unexpectedIds.length) reasons.push('unapproved-id-observed');

  const parked = action === 'park-block' || action === 'block-regression'
    ? {
        blockId: input.blockId,
        owner: input.owner,
        reason: reasons.join(', '),
        resumeWhen: action === 'park-block'
          ? 'Rebase on the recorded current main, resolve only the listed overlap, and rerun required checks on the new exact head.'
          : 'Restore the approved manifest and required checks on an exact candidate head; do not lower expectations to observed output.',
      }
    : null;

  return {
    schemaVersion: 1,
    blockId: input.blockId,
    owner: input.owner,
    classification: Object.fromEntries(candidateFiles.map(path => [path, classifyFile(path)])),
    expected: {
      ids: approvedIds,
      net: expectedNet,
      source: 'independent-approved-manifest',
    },
    observed: {
      ids: observedIds,
      net: observedIds.length,
      missingIds,
      unexpectedIds,
    },
    main: {
      moved: mainMoved,
      observedSha: input.main.observedSha,
      currentSha: input.main.currentSha,
      changedFilesSinceBase: mainChanges,
    },
    conflicts: {
      overlapFiles,
      changedDependencies,
    },
    checks: {
      required: requiredChecks,
      reusable: reusableChecks,
      missing: missingChecks,
      pending: pendingChecks,
      failed: failedChecks,
      stale: staleChecks,
    },
    action,
    reasons: unique(reasons),
    independentFiles: candidateFiles.filter(path => !overlapFiles.includes(path)),
    parked,
  };
}

if (require.main === module) {
  const file = process.argv[2];
  assert(file, 'Usage: node scripts/integration-adjustment.cjs manifest.json');
  process.stdout.write(JSON.stringify(analyzeIntegration(JSON.parse(readFileSync(file, 'utf8'))), null, 2) + '\n');
}

module.exports = {analyzeIntegration, classifyFile};
