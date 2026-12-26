'use strict';
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const { mergeReports, testFiles } = require('./qa-merge-unit-reports.cjs');

const root = '/work/repo';
const part = (...names) => ({ numTotalTests: names.length, numPassedTests: names.length, success: true, startTime: 5,
  testResults: names.map(name => ({ name: root + '/' + name, assertionResults: [{ fullName: name, status: 'passed' }] })) });

test('joins the parts to one complete report', () => {
  const merged = mergeReports([part('src/a.test.ts'), part('src/b.test.ts', 'src/c.test.tsx')], root,
    ['src/a.test.ts', 'src/b.test.ts', 'src/c.test.tsx']);
  assert.equal(merged.numTotalTests, 3);
  assert.equal(merged.testResults.length, 3);
  assert.equal(merged.success, true);
});

test('refuses missing, repeated, unknown, empty and miscounted parts', () => {
  const all = ['src/a.test.ts', 'src/b.test.ts'];
  assert.throws(() => mergeReports([part('src/a.test.ts')], root, all), /did not run: src\/b\.test\.ts/);
  assert.throws(() => mergeReports([part('src/a.test.ts'), part('src/a.test.ts', 'src/b.test.ts')], root, all), /ran twice/);
  assert.throws(() => mergeReports([part('src/a.test.ts'), part('src/b.test.ts', 'src/x.test.ts')], root, all), /Unexpected/);
  assert.throws(() => mergeReports([part('src/a.test.ts', 'src/b.test.ts'), part()], root, all), /incomplete unit test part 2/);
  assert.throws(() => mergeReports([], root, all), /No unit test parts/);
  assert.throws(() => mergeReports([{ ...part('src/a.test.ts'), numTotalTests: 2 }, part('src/b.test.ts')], root, all), /count differs/);
  assert.throws(() => mergeReports([part('../other/a.test.ts')], root, all), /outside/);
});

test('one failed part keeps the joined report unsuccessful', () => {
  assert.equal(mergeReports([part('src/a.test.ts'), { ...part('src/b.test.ts'), success: false }], root,
    ['src/a.test.ts', 'src/b.test.ts']).success, false);
});

test('the expected files are exactly the tracked unit tests', () => {
  const repository = path.join(__dirname, '..');
  const tracked = execFileSync('git', ['ls-files', 'src'], { cwd: repository, encoding: 'utf8' }).split('\n')
    .filter(name => /\.(test|spec)\.tsx?$/.test(name) && fs.existsSync(path.join(repository, name))).sort();
  assert.deepEqual(testFiles(repository).filter(name => tracked.includes(name)), tracked);
});
