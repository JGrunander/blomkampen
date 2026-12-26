'use strict';
// The unit tests run in parallel parts, separately for the candidate and for
// its exact base. This joins the parts of one side into the ordinary complete
// report and refuses anything that is not exactly the full set of test files.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const TEST_FILE = /\.(test|spec)\.tsx?$/;

function testFiles(root, directory = 'src') {
  return fs.readdirSync(path.join(root, directory), { withFileTypes: true }).flatMap(entry => {
    const relative = directory + '/' + entry.name;
    if (entry.isDirectory()) return testFiles(root, relative);
    return entry.isFile() && TEST_FILE.test(entry.name) ? [relative] : [];
  }).sort();
}

const COUNTERS = ['numTotalTestSuites', 'numPassedTestSuites', 'numFailedTestSuites', 'numPendingTestSuites',
  'numTotalTests', 'numPassedTests', 'numFailedTests', 'numPendingTests', 'numTodoTests'];

/** parts: parsed Vitest JSON reports. expected: every test file that must be present, once. */
function mergeReports(parts, root, expected) {
  assert(Array.isArray(parts) && parts.length > 0, 'No unit test parts');
  assert(Array.isArray(expected) && expected.length > 0, 'No expected unit test files');
  const seen = new Set();
  for (const [index, part] of parts.entries()) {
    assert(Array.isArray(part?.testResults) && part.testResults.length > 0 && part.numTotalTests > 0,
      'Empty or incomplete unit test part ' + (index + 1));
    const collected = part.testResults.reduce((sum, file) => sum + file.assertionResults.length, 0);
    assert.equal(collected, part.numTotalTests, 'Unit test count differs from collected results in part ' + (index + 1));
    for (const file of part.testResults) {
      const name = path.relative(root, file.name).split(path.sep).join('/');
      assert(!name.startsWith('..'), 'Unit test file outside the tested revision: ' + file.name);
      assert(!seen.has(name), 'Unit test file ran twice: ' + name);
      seen.add(name);
    }
  }
  const wanted = new Set(expected);
  const missing = expected.filter(name => !seen.has(name));
  const extra = [...seen].filter(name => !wanted.has(name));
  assert(!missing.length, 'Unit test files did not run: ' + missing.join(', '));
  assert(!extra.length, 'Unexpected unit test files: ' + extra.join(', '));
  const merged = { ...parts[0], testResults: parts.flatMap(part => part.testResults) };
  for (const key of COUNTERS) merged[key] = parts.reduce((sum, part) => sum + (part[key] ?? 0), 0);
  merged.success = parts.every(part => part.success === true);
  merged.startTime = Math.min(...parts.map(part => part.startTime));
  return merged;
}

function run([reportRoot, checkout, directory, count, output, ...selected]) {
  assert(reportRoot && checkout && directory && /^[1-9]\d*$/.test(count || '') && output,
    'Usage: qa-merge-unit-reports.cjs report-root checkout parts-directory part-count output.json [test files]');
  const parts = Array.from({ length: Number(count) }, (_, index) =>
    JSON.parse(fs.readFileSync(path.join(directory, `vitest-part-${index + 1}.json`), 'utf8')));
  const merged = mergeReports(parts, path.resolve(reportRoot), selected.length ? selected : testFiles(checkout));
  fs.writeFileSync(output, JSON.stringify(merged));
  console.log(`Joined ${parts.length} unit test parts: ${merged.testResults.length} files, ${merged.numTotalTests} tests`);
}

module.exports = { mergeReports, testFiles };
if (require.main === module) run(process.argv.slice(2));
