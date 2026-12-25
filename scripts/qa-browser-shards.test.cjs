'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { DEFAULT_SECONDS, SPLIT, balance, partName, playwrightArguments, select, specFiles } = require('./qa-browser-shards.cjs');

const timings = JSON.parse(fs.readFileSync(path.join(__dirname, 'qa-browser-timings.json'), 'utf8')).seconds;

test('every browser test file runs in exactly one of the four shards', () => {
  const assigned = [1, 2, 3, 4].flatMap(shard => select(shard, 4));
  assert.equal(new Set(assigned).size, assigned.length);
  const units = specFiles().flatMap(file => SPLIT[file] ? Object.keys(SPLIT[file]).map(part => partName(file, part)) : [file]);
  assert.deepEqual([...assigned].sort(), units.sort());
  const tracked = execFileSync('git', ['ls-files', 'e2e'], { cwd: path.join(__dirname, '..'), encoding: 'utf8' })
    .split('\n').filter(name => /\.(spec|test)\.[cm]?[jt]sx?$/.test(name)).sort();
  assert.deepEqual(tracked.filter(name => !assigned.some(unit => unit.split('#')[0] === name)), []);
});

test('new, unmeasured and removed files are handled', () => {
  const shards = balance(['e2e/a.spec.ts', 'e2e/b.spec.ts', 'e2e/ny.spec.ts'], { 'e2e/a.spec.ts': 10, 'e2e/b.spec.ts': 20, 'e2e/borta.spec.ts': 999, 'e2e/ny.spec.ts': NaN }, 2);
  assert.deepEqual(shards.flatMap(shard => shard.files).sort(), ['e2e/a.spec.ts', 'e2e/b.spec.ts', 'e2e/ny.spec.ts']);
  assert.deepEqual(shards.map(shard => shard.seconds).sort((a, b) => a - b), [30, DEFAULT_SECONDS]);
});

test('the assignment is deterministic and refuses unsafe input', () => {
  const files = specFiles();
  assert.deepEqual(balance(files, timings, 4), balance([...files].reverse(), timings, 4));
  assert.throws(() => balance(['e2e/a.spec.ts', 'e2e/a.spec.ts'], {}, 1), /Duplicate/);
  assert.throws(() => balance([], {}, 1), /Too few/);
  for (const bad of [0, 5, 1.5, NaN]) assert.throws(() => select(bad, 4), /Invalid/);
});

test('a file name cannot select another file by accident', () => {
  const files = specFiles();
  for (const file of files) assert.deepEqual(files.filter(other => new RegExp(file).test(other)), [file]);
});

test('a split file runs each of its tests in exactly one half', () => {
  const [file] = Object.keys(SPLIT);
  const titles = ['/', '/dela/alla-ord'].flatMap(route => [
    `${file} Icelandic pilot ${route} 1280 is-sv`, `${file} reviewed Saker ${route} sv-is`]);
  const runs = part => {
    const flag = playwrightArguments([partName(file, part), 'e2e/a.spec.ts']).find(arg => arg.startsWith('--grep-invert='));
    return titles.filter(title => !new RegExp(flag.slice('--grep-invert='.length)).test(title));
  };
  const halves = Object.keys(SPLIT[file]).map(runs);
  assert.deepEqual(halves.map(half => half.length), [2, 2]);
  assert.deepEqual(halves.flat().sort(), [...titles].sort());
  assert.deepEqual(playwrightArguments(Object.keys(SPLIT[file]).map(part => partName(file, part))), [file]);
});

test('list, candidate and base use the same saved assignment', () => {
  const workflow = fs.readFileSync(path.join(__dirname, '../.github/workflows/blomkampen-qa.yml'), 'utf8');
  assert.equal(workflow.match(/node scripts\/qa-browser-shards\.cjs /g).length, 1);
  assert.equal(workflow.match(/mapfile -t args < "\$RUNNER_TEMP\/browser-shard\.txt"; test "\$\{#args\[@\]\}" -gt 0 \|\| exit 2; shard=\(\); fi/g).length, 3);
  assert.equal(workflow.match(/"\$\{shard\[@\]\}"/g).length, 3);
});
