const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

function normalizeReason(message, roots = []) {
  let reason = String(message || '').replace(/\u001b\[[0-9;]*m/g, '');
  for (const root of roots.filter(Boolean)) {
    reason = reason.replaceAll(path.resolve(root) + path.sep, '');
    reason = reason.replaceAll(path.resolve(root).replaceAll(path.sep, '/') + '/', '');
  }
  reason = reason.replaceAll('\\', '/').trim();
  const markers = ['\n\nHere are the accessible roles:', '\n\nIgnored nodes:'];
  const starts = markers.map(marker => reason.indexOf(marker)).filter(index => index >= 0);
  return starts.length ? reason.slice(0, Math.min(...starts)).trim() : reason;
}

function diagnosticSignature(reason) {
  const text = String(reason || '')
    .replace(/\n\nCall log:[\s\S]*$/i, '')
    .replace(/\n\n\s*\d+\s*\|[\s\S]*$/i, '')
    .trim();
  if (!text || /^Test timeout of \d+ms exceeded\.?$/i.test(text)) return '';
  const firstLine = text.split('\n')[0]
    .replace(/resolved to \d+ elements/i, 'resolved to multiple elements')
    .replace(/timeout of \d+ms/i, 'timeout')
    .trim();
  if (/strict mode violation/i.test(firstLine)) return firstLine;
  const details = text.split('\n').slice(1)
    .map(line => line.trim())
    .filter(line => /^(Locator|Expected|Received):/i.test(line))
    .map(line => line.replace(/Timeout:\s*\d+ms/i, 'Timeout'));
  return [firstLine, ...details].join('\n');
}

function comparableResult(value) {
  return {
    expectedStatus: value.expectedStatus,
    attempts: value.attempts.map(attempt => {
      if (!['failed', 'timedOut', 'interrupted'].includes(attempt.status)) return attempt;
      return {
        status: 'failed',
        reasons: [...new Set(attempt.reasons.map(diagnosticSignature).filter(Boolean))].sort(),
      };
    }),
  };
}

function inventory(reportPath, roots = []) {
  const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
  assert(report && Array.isArray(report.suites), 'Invalid Playwright JSON report');
  assert(report.suites.length > 0, 'Empty Playwright JSON report');
  assert(report.stats && Number.isFinite(report.stats.duration), 'Incomplete Playwright JSON report');
  assert(!report.errors?.length, 'Playwright run-level error: ' + normalizeReason(report.errors[0]?.message, roots));
  const items = new Map();

  function add(key, value) {
    assert(!items.has(key), 'Duplicate browser test identity: ' + key);
    items.set(key, value);
  }

  function visit(suite, parents = []) {
    const titles = suite.title ? [...parents, suite.title] : parents;
    for (const spec of suite.specs || []) {
      assert(Array.isArray(spec.tests) && spec.tests.length > 0,
        'Browser test without result: ' + [...titles, spec.title].join(' › '));
      for (const test of spec.tests) {
        assert(Array.isArray(test.results),
          'Browser test without result inventory: ' + [...titles, spec.title].join(' › '));
        const recordedResults = test.results.length
          ? test.results
          : test.status === 'skipped'
            ? [{status: 'skipped'}]
            : [];
        assert(recordedResults.length > 0,
          'Browser test without completed attempt: ' + [...titles, spec.title].join(' › '));
        const attempts = recordedResults.map(result => {
          assert(['passed', 'failed', 'timedOut', 'skipped', 'interrupted'].includes(result.status),
            'Unknown browser status: ' + result.status);
          const errors = [result.error, ...(result.errors || [])]
            .filter(Boolean)
            .map(error => normalizeReason(error.message || error.value || error.stack, roots))
            .filter(Boolean);
          if (['failed', 'timedOut', 'interrupted'].includes(result.status)) {
            assert(errors.length > 0, 'Browser failure without diagnostic');
          }
          return {status: result.status, reasons: [...new Set(errors)].sort()};
        });
        const file = String(spec.file || suite.file || '').replaceAll('\\', '/');
        assert(file, 'Browser test without file identity');
        const key = JSON.stringify([file, ...titles, spec.title, test.projectName || test.projectId || '']);
        add(key, {expectedStatus: test.expectedStatus, attempts});
      }
    }
    for (const child of suite.suites || []) visit(child, titles);
  }

  for (const suite of report.suites) visit(suite);
  assert(items.size > 0, 'No browser test results collected');
  const total = ['expected', 'unexpected', 'flaky', 'skipped']
    .map(key => report.stats[key])
    .reduce((sum, value) => sum + value, 0);
  assert.equal(total, items.size, 'Browser report count differs from collected results');
  return items;
}

function compare(base, candidate) {
  const findings = [];
  const resolved = [];
  const newPassing = [];
  const priorities = {P1: 0, P2: 0, P3: 0, P4: 0};
  const hasFailure = value => value.attempts.some(attempt => ['failed', 'timedOut', 'interrupted'].includes(attempt.status));
  const cleanPass = value => value.attempts.length > 0 && value.attempts.every(attempt => attempt.status === 'passed');
  for (const key of new Set([...base.keys(), ...candidate.keys()])) {
    const old = base.get(key);
    const current = candidate.get(key);
    const identity = JSON.parse(key);
    if (!old) {
      if (cleanPass(current)) newPassing.push({problem: 'new passing browser coverage', key: identity, candidate: current});
      else {
        findings.push({priority: 'P2', problem: 'new non-passing browser test result', key: identity, candidate: current});
        priorities.P2++;
      }
      continue;
    }
    if (!current) {
      findings.push({priority: 'P2', problem: 'missing browser test result', key: identity, base: old});
      priorities.P2++;
      continue;
    }
    if (JSON.stringify(comparableResult(old)) === JSON.stringify(comparableResult(current))) {
      if (hasFailure(current)) {
        findings.push({priority: 'P4', problem: 'identical baseline browser failure', key: identity, result: current});
        priorities.P4++;
      }
      continue;
    }
    if (!cleanPass(old) && cleanPass(current)) {
      resolved.push({problem: 'baseline browser failure resolved', key: identity, base: old, candidate: current});
      continue;
    }
    findings.push({priority: 'P2', problem: 'new or changed browser result', key: identity, base: old, candidate: current});
    priorities.P2++;
  }
  return {blocking: priorities.P1 > 0 || priorities.P2 > 0, priorities, resolved, newPassing, findings};
}

// When every candidate test passed on its first attempt, no result of the same
// tests on the base can block: each comparison is equal, resolved or new and
// passing. Only then may the identical run against the base app be left out.
// One failure, retry or skipped test makes the base run necessary.
function cleanCandidate(candidate) {
  return candidate.size > 0 && [...candidate.values()].every(value => value.expectedStatus === 'passed' &&
    value.attempts.length === 1 && value.attempts[0].status === 'passed');
}

function recordClean(candidateFile, output) {
  const candidate = inventory(candidateFile);
  if (!cleanCandidate(candidate)) return false;
  const result = {blocking: false, priorities: {P1: 0, P2: 0, P3: 0, P4: 0}, resolved: [], newPassing: [], findings: [],
    baseRun: 'not needed: every candidate test passed on its first attempt', candidateTests: candidate.size};
  fs.writeFileSync(output, JSON.stringify(result, null, 2));
  console.log(`Browser QA priority: all ${candidate.size} candidate tests passed; base run not needed`);
  return true;
}

function run([baseFile, candidateFile, output]) {
  try {
    assert(baseFile && candidateFile && output, 'Usage: qa-browser-priority.cjs base.json candidate.json output.json');
    const roots = [process.cwd(), process.env.RUNNER_TEMP, process.env.GITHUB_WORKSPACE];
    const result = compare(inventory(baseFile, roots), inventory(candidateFile, roots));
    fs.writeFileSync(output, JSON.stringify(result, null, 2));
    const summary = `Browser QA priority: ${JSON.stringify(result.priorities)}; ${result.blocking ? 'BLOCK' : 'PASS with recorded follow-up'}`;
    console.log(summary);
    if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary + '\n');
    process.exitCode = result.blocking ? 1 : 0;
  } catch (error) {
    const result = {blocking: true, priorities: {P1: 1, P2: 0, P3: 0, P4: 0}, findings: [
      {priority: 'P1', problem: 'Invalid/incomplete browser comparison', reason: error.message},
    ]};
    if (output) fs.writeFileSync(output, JSON.stringify(result, null, 2));
    console.error(error);
    process.exitCode = 1;
  }
}

function selfTest() {
  const key = JSON.stringify(['e2e/example.spec.ts', 'suite', 'example', 'chromium']);
  const result = value => new Map([[key, value]]);
  const pass = {expectedStatus: 'passed', attempts: [{status: 'passed', reasons: []}]};
  const fail = {expectedStatus: 'passed', attempts: [{status: 'failed', reasons: ['same diagnostic']}]};
  assert.deepEqual(compare(result(pass), result(pass)).priorities, {P1: 0, P2: 0, P3: 0, P4: 0});
  assert.equal(compare(result(fail), result(fail)).priorities.P4, 1);
  assert.equal(compare(result(pass), result(fail)).blocking, true);
  assert.equal(compare(result(fail), result({...fail, attempts: [{status: 'failed', reasons: ['changed diagnostic']}]})).blocking, true);
  assert.equal(compare(result(pass), new Map()).blocking, true);
  assert.equal(compare(new Map(), result(pass)).blocking, false);
  assert.equal(compare(result(fail), result(pass)).resolved.length, 1);
  assert.equal(normalizeReason('/tmp/a/file.ts:1\n\nIgnored nodes: x', ['/tmp/a']), 'file.ts:1');
  const strictBase = {expectedStatus: 'passed', attempts: [{status: 'failed', reasons: [
    "Error: locator.click: Error: strict mode violation: locator('.trigger') resolved to 2 elements:\nold suggestion\n\nCall log:\n  - waiting",
  ]}]};
  const strictCandidate = {expectedStatus: 'passed', attempts: [{status: 'failed', reasons: [
    "Error: locator.click: Error: strict mode violation: locator('.trigger') resolved to 3 elements:\nnew suggestion\n\nCall log:\n  - waiting",
  ]}]};
  assert.equal(compare(result(strictBase), result(strictCandidate)).priorities.P4, 1);
  const timeoutCandidate = {expectedStatus: 'passed', attempts: [{status: 'timedOut', reasons: [
    "Error: expect(locator).toBeVisible() failed\n\nLocator: getByText('same')\nExpected: visible\nError: element(s) not found\n\nCall log:\n  - Test ended.",
    'Test timeout of 30000ms exceeded.',
  ]}]};
  const failedBase = {expectedStatus: 'passed', attempts: [{status: 'failed', reasons: [
    "Error: expect(locator).toBeVisible() failed\n\nLocator: getByText('same')\nExpected: visible\nTimeout: 5000ms\nError: element(s) not found\n\nCall log:\n  - waiting",
  ]}]};
  assert.equal(compare(result(failedBase), result(timeoutCandidate)).priorities.P4, 1);
  const changedLocator = {expectedStatus: 'passed', attempts: [{status: 'failed', reasons: [
    "Error: expect(locator).toBeVisible() failed\n\nLocator: getByText('different')\nExpected: visible\nError: element(s) not found",
  ]}]};
  assert.equal(compare(result(failedBase), result(changedLocator)).priorities.P2, 1);
  assert.equal(cleanCandidate(result(pass)), true);
  for (const base of [pass, fail, {expectedStatus: 'passed', attempts: [{status: 'skipped', reasons: []}]}]) {
    assert.equal(compare(result(base), result(pass)).blocking, false);
  }
  assert.equal(compare(new Map(), result(pass)).blocking, false);
  assert.equal(cleanCandidate(new Map()), false);
  assert.equal(cleanCandidate(result(fail)), false);
  assert.equal(cleanCandidate(result({expectedStatus: 'passed', attempts: [{status: 'skipped', reasons: []}]})), false);
  assert.equal(cleanCandidate(result({expectedStatus: 'failed', attempts: [{status: 'passed', reasons: []}]})), false);
  assert.equal(cleanCandidate(result({expectedStatus: 'passed', attempts: [...fail.attempts, ...pass.attempts]})), false);
  console.log('20 browser priority assertions passed');
}

module.exports = {cleanCandidate, compare, diagnosticSignature, inventory, normalizeReason};
if (require.main === module) {
  if (process.argv.length === 2) selfTest();
  else if (process.argv[2] === '--clean') process.exitCode = recordClean(process.argv[3], process.argv[4]) ? 0 : 3;
  else run(process.argv.slice(2));
}
