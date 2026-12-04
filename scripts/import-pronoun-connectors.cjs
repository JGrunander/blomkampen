// Append this reviewed block without re-sharding or touching existing drafts.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {root, readBank, assertValid, loadTS} = require('./content-tools.cjs');
const source = JSON.parse(fs.readFileSync(path.join(root, 'content/source/pronoun-connectors-2026-11-03.json'), 'utf8'));
const bank = readBank();
const review = JSON.parse(fs.readFileSync(path.join(root, 'src/content/reviews/grammar-foundation.json'), 'utf8'));
const {applyGrammarReview} = loadTS('src/content/grammarReview.ts');
const current = JSON.parse(JSON.stringify(applyGrammarReview(bank, review)));
const ids = new Map(current.entries.map(e => [e.entryId, e]));
const missing = source.entries.filter(e => !ids.has(e.entryId));
for (const e of source.entries) if (ids.has(e.entryId)) assert.deepEqual(ids.get(e.entryId), e, 'Existing entry changed: ' + e.entryId);
for (const [key, pair] of Object.entries(source.clueSets)) {
  if (current.clueSets[key]) assert.deepEqual(current.clueSets[key], pair, 'Existing clue changed: ' + key);
}
assert.equal(new Set(source.entries.map(e => e.entryId)).size, source.entries.length);
const combined = {...bank, entries: [...bank.entries, ...missing], clueSets: {...bank.clueSets, ...source.clueSets}};
assertValid(applyGrammarReview(combined, review));
if (!missing.length) {
  console.log('Pronoun/connector block already present; no changes.');
} else {
  assert.equal(missing.length, source.entries.length, 'Partial import must be reviewed before writing');
  const dir = path.join(root, 'src/content/catalog');
  const meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'));
  const lastPath = path.join(dir, meta.entryShards.at(-1));
  const last = JSON.parse(fs.readFileSync(lastPath, 'utf8'));
  assert.ok(last.length + missing.length <= 1000, 'A new shard and editor import are required');
  fs.writeFileSync(lastPath, JSON.stringify([...last, ...missing], null, 1) + '\n');
  meta.clueSets = combined.clueSets;
  meta.revision += 1;
  fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify(meta, null, 1) + '\n');
  console.log(`Added ${missing.length} native grammar contexts; catalog revision ${meta.revision}.`);
}
