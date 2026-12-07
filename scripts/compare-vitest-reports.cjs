// Usage: node scripts/compare-vitest-reports.cjs base.json candidate.json base-root candidate-root
// Generate both reports with the same full Vitest command and dependency versions.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

function inventory(reportPath, checkout) {
  const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
  const root = path.resolve(checkout);
  const items = new Map();
  const totals = { passed: 0, failed: 0, skipped: 0, todo: 0 };
  function add(key, status, message = '') {
    const values = items.get(key) || [];
    const reason = normalizeFailureReason(message, root);
    if (status === 'failed') assert(reason, 'Failure without diagnostic: ' + key);
    values.push({ status, reason });
    items.set(key, values);
  }
  assert(report.testResults.length && report.numTotalTests > 0, 'Empty report');
  for (const suite of report.testResults) {
    const file = path.relative(root, path.resolve(root, suite.name));
    assert(file && !file.startsWith('../'), 'Wrong checkout for ' + suite.name);
    assert(['failed', 'passed'].includes(suite.status), 'Incomplete suite ' + file);
    const failedTests = suite.assertionResults.some(t => t.status === 'failed');
    const suiteError = suite.status === 'failed' && (suite.message || !failedTests);
    add(JSON.stringify([file]), suiteError ? 'failed' : 'passed', suite.message);
    for (const test of suite.assertionResults) {
      assert(test.status !== 'pending', 'Incomplete test in ' + file + ': ' + test.fullName);
      assert(Object.hasOwn(totals, test.status), 'Unknown status ' + test.status);
      totals[test.status]++;
      const messages = test.failureMessages.map(m => m.split(/\n\s+at /)[0]).sort();
      add(JSON.stringify([file, test.fullName]), test.status, messages.join('\n'));
    }
  }
  assert.equal(Object.values(totals).reduce((a,b) => a+b), report.numTotalTests);
  assert.equal(totals.failed, report.numFailedTests);
  assert.equal(totals.passed, report.numPassedTests);
  assert.equal(totals.skipped, report.numPendingTests, 'Skipped test count differs from Vitest summary');
  assert.equal(totals.todo, report.numTodoTests, 'Todo test count differs from Vitest summary');
  return items;
}

function normalizeFailureReason(message, root) {
  const reason = message.replaceAll(root + '/', '').split(/\n\s+at /)[0].trim();
  const diagnosticMarkers = [
    '\n\nHere are the accessible roles:',
    '\n\nIgnored nodes:',
  ];
  const starts = diagnosticMarkers.map(marker => reason.indexOf(marker)).filter(index => index >= 0);
  return starts.length ? reason.slice(0, Math.min(...starts)).trim() : reason;
}

function compare(base, candidate) {
  const findings = [];
  function record(key, problem, value) {
    findings.push({ key: JSON.parse(key), problem, ...value });
  }
  for (const key of new Set([...base.keys(), ...candidate.keys()])) {
    const old = [...(base.get(key) || [])];
    const current = [...(candidate.get(key) || [])];
    for (let i = current.length - 1; i >= 0; i--) {
      const match = old.findIndex(v => v.status === current[i].status && v.reason === current[i].reason);
      if (match >= 0) { old.splice(match, 1); current.splice(i, 1); }
    }
    for (const entry of current) {
      if (entry.status !== 'passed') record(key, 'new or changed result', entry);
      if (old.length) old.pop();
    }
    for (const entry of old) record(key, 'missing result', entry);
  }
  return findings;
}

function main([baseFile, candidateFile, baseRoot, candidateRoot]) {
  const findings = compare(inventory(baseFile, baseRoot), inventory(candidateFile, candidateRoot));
  console.log(JSON.stringify({ findings }, null, 2));
  process.exitCode = findings.length ? 1 : 0;
}

if (require.main === module) main(process.argv.slice(2));

module.exports = { compare, inventory, normalizeFailureReason };
