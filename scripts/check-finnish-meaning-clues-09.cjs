const assert = require('node:assert/strict');
const fs = require('node:fs');
const {loadTS} = require('./content-tools.cjs');
const {exerciseHint} = loadTS('src/content/exercises.ts');

const bank = JSON.parse(fs.readFileSync('src/content/published.json', 'utf8'));
const block = process.argv[2] || '09';
assert.match(block, /^\d{2}$/);
const rows = fs.readFileSync(`content/source/finnish-meaning-clues-${block}.tsv`, 'utf8').trim().split('\n').filter(line => line.trim()).map(line => {
  const [key, hint, vagueHint] = line.split('|').map(cell => cell.trim());
  return {key, hint, vagueHint};
});
let affectedEntries = 0;
let lookupChecks = 0;

for (const row of rows) {
  assert.deepEqual(bank.clueSets[row.key]?.fi, {hint: row.hint, vagueHint: row.vagueHint}, row.key);
  const entries = bank.entries.filter(entry => entry.supportClueKey === row.key && entry.reviewStatus === 'published');
  assert.ok(entries.length > 0, `No published entries for ${row.key}`);
  affectedEntries += entries.length;
  for (const entry of entries) {
    const clue = exerciseHint(bank, entry, 'fi');
    assert.ok(clue?.hint && clue?.vagueHint, `${entry.entryId} fi`);
    assert.notEqual(clue.hint, clue.vagueHint, entry.entryId);
    assert.ok(clue.hint.includes(entry.exercisePrompt), `${entry.entryId} direct context`);
    assert.ok(clue.vagueHint.includes(entry.exercisePrompt), `${entry.entryId} vague context`);
    lookupChecks++;
  }
}

const missing = Object.entries(bank.clueSets).filter(([, set]) => !set.fi).map(([key]) => key);
assert.ok(rows.every(row => !missing.includes(row.key)), 'A reviewed Finnish clue is missing from the built bank');
assert.ok(missing.every(key => key.startsWith('rule.')), `Unexpected non-rule Finnish gaps: ${missing.filter(key => !key.startsWith('rule.')).join(', ')}`);
const result = {
  addedFinnishClueSets: rows.length,
  affectedPublishedEntries: affectedEntries,
  actualFinnishHintLookups: lookupChecks,
  remainingSharedClueSetsWithoutFinnish: missing.length,
  remainingByPrefix: Object.fromEntries(Object.entries(missing.reduce((groups, key) => {
    const prefix = key.split('.')[0];
    groups[prefix] = (groups[prefix] || 0) + 1;
    return groups;
  }, {})).sort((a, b) => b[1] - a[1])),
  review: 'AI editorial Finnish meaning review; no external native-speaker certification',
};
fs.writeFileSync(`docs/content-review/finnish-meaning-clues-${block}-2026-11-05.json`, JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result));
