'use strict';
// Balance the four browser QA shards by measured time instead of test count.
// Every spec file belongs to exactly one shard. A file without a measurement
// still runs, with a cautious default; a stale measurement is simply ignored.
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const DEFAULT_SECONDS = 120;
// One file is longer than a whole balanced shard. Its two halves cover the two
// game routes and may run in different shards; test names and count are unchanged.
const SPLIT = {
  'e2e/icelandic-ordinary-pilot.spec.ts': {
    shared: 'icelandic-ordinary-pilot\\.spec\\.ts.* /dela/alla-ord ',
    main: 'icelandic-ordinary-pilot\\.spec\\.ts.* / ',
  },
};
const partName = (file, part) => file + '#' + part;
const demand = (ok, message) => { if (!ok) throw Error(message); };

function specFiles(directory = path.join(root, 'e2e')) {
  return fs.readdirSync(directory, { recursive: true }).map(name => name.split(path.sep).join('/'))
    .filter(name => /\.(?:spec|test)\.[cm]?[jt]sx?$/.test(name)).sort().map(name => 'e2e/' + name);
}

function balance(files, seconds, count) {
  demand(Number.isSafeInteger(count) && count > 0 && files.length >= count, 'Too few browser test files for the shards');
  demand(new Set(files).size === files.length, 'Duplicate browser test file');
  const weight = file => Number.isFinite(seconds[file]) && seconds[file] > 0 ? seconds[file] : DEFAULT_SECONDS;
  const shards = Array.from({ length: count }, () => ({ files: [], seconds: 0 }));
  for (const file of [...files].sort((a, b) => weight(b) - weight(a) || (a < b ? -1 : 1))) {
    const target = shards.reduce((least, shard) => shard.seconds < least.seconds ? shard : least);
    target.files.push(file);
    target.seconds += weight(file);
  }
  for (const shard of shards) shard.files.sort();
  const assigned = shards.flatMap(shard => shard.files).sort();
  demand(JSON.stringify(assigned) === JSON.stringify([...files].sort()), 'A browser test file is missing from the shards');
  return shards;
}

function select(shard, count) {
  demand(Number.isSafeInteger(shard) && shard >= 1 && shard <= count, 'Invalid browser shard');
  const { seconds } = JSON.parse(fs.readFileSync(path.join(__dirname, 'qa-browser-timings.json'), 'utf8'));
  const units = specFiles().flatMap(file => SPLIT[file] ? Object.keys(SPLIT[file]).map(part => partName(file, part)) : [file]);
  const weights = { ...seconds };
  for (const [file, parts] of Object.entries(SPLIT)) for (const part of Object.keys(parts))
    weights[partName(file, part)] = seconds[file] / Object.keys(parts).length;
  return balance(units, weights, count)[shard - 1].files;
}

// Playwright arguments: every file once, and the other half of a split file excluded.
function playwrightArguments(units) {
  const files = [...new Set(units.map(unit => unit.split('#')[0]))];
  const excluded = files.flatMap(file => Object.entries(SPLIT[file] ?? {})
    .filter(([part]) => !units.includes(partName(file, part))).map(([, pattern]) => pattern));
  return excluded.length ? [...files, '--grep-invert=' + excluded.join('|')] : files;
}

if (require.main === module) {
  const [shard, count] = process.argv.slice(2).map(Number);
  process.stdout.write(playwrightArguments(select(shard, count)).join('\n') + '\n');
}
module.exports = { DEFAULT_SECONDS, SPLIT, balance, partName, playwrightArguments, select, specFiles };
