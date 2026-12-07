const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const { compare, inventory, normalizeFailureReason } = require('./compare-vitest-reports.cjs');

function result(file, tests, status = 'failed', message = '') {
  return {
    name: file,
    status,
    message,
    assertionResults: tests.map(({ name, status: testStatus, failure = '' }) => ({
      fullName: name,
      status: testStatus,
      failureMessages: failure ? [failure] : [],
    })),
  };
}

function report(testResults) {
  const assertions = testResults.flatMap(suite => suite.assertionResults);
  return {
    testResults,
    numTotalTests: assertions.length,
    numFailedTests: assertions.filter(item => item.status === 'failed').length,
    numPassedTests: assertions.filter(item => item.status === 'passed').length,
    numPendingTests: assertions.filter(item => ['pending', 'skipped'].includes(item.status)).length,
    numTodoTests: assertions.filter(item => item.status === 'todo').length,
  };
}

function writeReport(directory, name, value) {
  const file = path.join(directory, name);
  fs.writeFileSync(file, JSON.stringify(value));
  return file;
}

function inventories(baseResult, candidateResult) {
  const checkout = fs.mkdtempSync(path.join(os.tmpdir(), 'vitest-report-'));
  const inside = value => ({ ...value, name: path.join(checkout, value.name) });
  const baseFile = writeReport(checkout, 'base.json', report([inside(baseResult)]));
  const candidateFile = writeReport(checkout, 'candidate.json', report([inside(candidateResult)]));
  return [inventory(baseFile, checkout), inventory(candidateFile, checkout)];
}

test('normalizes Testing Library DOM diagnostics but preserves the assertion cause', () => {
  const root = '/checkout';
  assert.equal(
    normalizeFailureReason('AssertionError: expected null not to be null\n\nIgnored nodes: comments\n<body>random task</body>', root),
    'AssertionError: expected null not to be null',
  );
  assert.equal(
    normalizeFailureReason('TestingLibraryElementError: Unable to find role "button"\n\nHere are the accessible roles:\nrandom task', root),
    'TestingLibraryElementError: Unable to find role "button"',
  );
});

test('ignores randomized task IDs and image order inside DOM dumps', () => {
  const file = 'src/test/PictureReplay.test.tsx';
  const failure = task => `AssertionError: expected null not to be null\n\nIgnored nodes: comments, script, style\n<body data-current-task="${task}">image order ${task}</body>`;
  const [base, candidate] = inventories(
    result(file, [{ name: 'replays the selected picture', status: 'failed', failure: failure('task-a') }]),
    result(file, [{ name: 'replays the selected picture', status: 'failed', failure: failure('task-b') }]),
  );
  assert.deepEqual(compare(base, candidate), []);
});

test('keeps a real PictureReplay assertion change visible', () => {
  const file = 'src/test/PictureReplay.test.tsx';
  const [base, candidate] = inventories(
    result(file, [{ name: 'replays the selected picture', status: 'failed', failure: 'AssertionError: expected null not to be null\n\nIgnored nodes: old DOM' }]),
    result(file, [{ name: 'replays the selected picture', status: 'failed', failure: 'AssertionError: expected 2 to be 3\n\nIgnored nodes: new DOM' }]),
  );
  assert.equal(compare(base, candidate)[0].problem, 'new or changed result');
});

test('reports new failed statuses and missing tests', () => {
  const file = 'src/test/flow.test.tsx';
  const [base, candidate] = inventories(
    result(file, [
      { name: 'opens the exercise', status: 'passed' },
      { name: 'advances to the next task', status: 'passed' },
    ], 'passed'),
    result(file, [
      { name: 'opens the exercise', status: 'failed', failure: 'AssertionError: expected open state' },
    ]),
  );
  assert.deepEqual(compare(base, candidate).map(item => item.problem).sort(), [
    'missing result',
    'new or changed result',
  ]);
});

test('reports a renamed assertion as a missing test result', () => {
  const file = 'src/test/flow.test.tsx';
  const [base, candidate] = inventories(
    result(file, [{ name: 'answers and advances', status: 'passed' }], 'passed'),
    result(file, [{ name: 'answers correctly and advances', status: 'passed' }], 'passed'),
  );
  assert.deepEqual(compare(base, candidate).map(item => item.problem), ['missing result']);
});

test('rejects an incomplete Vitest report', () => {
  const checkout = fs.mkdtempSync(path.join(os.tmpdir(), 'vitest-report-'));
  const file = writeReport(checkout, 'incomplete.json', report([
    result(path.join(checkout, 'src/test/flow.test.tsx'), [
      { name: 'opens the exercise', status: 'pending' },
    ], 'pending'),
  ]));
  assert.throws(() => inventory(file, checkout), /Incomplete suite/);
});

test('rejects an unfinished test even when Vitest marks its file passed', () => {
  const checkout = fs.mkdtempSync(path.join(os.tmpdir(), 'vitest-report-'));
  const file = writeReport(checkout, 'pending.json', report([
    result(path.join(checkout, 'src/test/flow.test.tsx'), [
      { name: 'opens the exercise', status: 'passed' },
      { name: 'advances to the next task', status: 'pending' },
    ], 'passed'),
  ]));
  assert.throws(() => inventory(file, checkout), /Incomplete test in .*advances to the next task/);
});

test('accepts completed reports with explicit skipped and todo tests and checks their counts', () => {
  const checkout = fs.mkdtempSync(path.join(os.tmpdir(), 'vitest-report-'));
  const complete = report([
    result(path.join(checkout, 'src/test/flow.test.tsx'), [
      { name: 'opens the exercise', status: 'passed' },
      { name: 'skips a test', status: 'skipped' },
      { name: 'records a todo', status: 'todo' },
    ], 'passed'),
  ]);
  assert.doesNotThrow(() => inventory(writeReport(checkout, 'complete.json', complete), checkout));

  const wrongSkipped = { ...complete, numPendingTests: 0 };
  const wrongTodo = { ...complete, numTodoTests: 0 };
  assert.throws(() => inventory(writeReport(checkout, 'wrong-skipped.json', wrongSkipped), checkout), /Skipped test count/);
  assert.throws(() => inventory(writeReport(checkout, 'wrong-todo.json', wrongTodo), checkout), /Todo test count/);
});
