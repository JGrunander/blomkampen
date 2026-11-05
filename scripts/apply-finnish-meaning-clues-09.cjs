const assert = require('node:assert/strict');
const fs = require('node:fs');

const sourcePath = process.argv[2] || 'content/source/finnish-meaning-clues-09.tsv';
const reviewPath = 'src/content/reviews/grammar-foundation.json';
const bank = JSON.parse(fs.readFileSync('src/content/published.json', 'utf8'));
const review = JSON.parse(fs.readFileSync(reviewPath, 'utf8'));

const rows = fs.readFileSync(sourcePath, 'utf8').trim().split('\n').filter(line => line.trim()).map((line, index) => {
  const cells = line.split('|');
  assert.equal(cells.length, 3, `Expected three cells on row ${index + 1}`);
  const [key, hint, vagueHint] = cells.map(cell => cell.trim());
  assert.ok(key && hint && vagueHint, `Empty value on row ${index + 1}`);
  assert.notEqual(hint, vagueHint, `Identical Finnish clues for ${key}`);
  assert.ok(!hint.includes('___') && !vagueHint.includes('___'), `Answer gap in ${key}`);
  return {key, hint, vagueHint};
});

assert.equal(new Set(rows.map(row => row.key)).size, rows.length, 'Duplicate clue key');
for (const row of rows) {
  const existing = bank.clueSets?.[row.key];
  assert.ok(existing, `Missing shared clue set ${row.key}`);
  assert.ok(!existing.fi, `Finnish clue set already exists for ${row.key}`);
  for (const language of Object.keys(bank.languageVariants).filter(language => language !== 'fi')) {
    assert.ok(existing[language]?.hint && existing[language]?.vagueHint, `Missing ${language} clue for ${row.key}`);
  }
  review.clueSets[row.key] = {...existing, fi: {hint: row.hint, vagueHint: row.vagueHint}};
}

fs.writeFileSync(reviewPath, JSON.stringify(review, null, 2) + '\n');
console.log(JSON.stringify({addedFinnishClueSets: rows.length, totalReviewClueSets: Object.keys(review.clueSets).length}));
