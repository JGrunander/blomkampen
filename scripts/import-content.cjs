// Stage new vocabulary without changing words already used by the game.
const fs = require('node:fs'), path = require('node:path');
const { isDeepStrictEqual } = require('node:util');
const { root, readBank, assertValid } = require('./content-tools.cjs');

function prepareImport(bank, incoming) {
  assertValid(incoming);
  if (incoming.baseRevision !== undefined && incoming.baseRevision !== (bank.revision ?? 1)) {
    throw Error('Exporten bygger på en annan katalogversion. Jämför med den senaste katalogen först.');
  }
  const existing = new Map(bank.entries.map(e => [e.entryId, e]));
  const oldCategories = new Map(bank.categories.map(c => [c.id, c]));
  const same = isDeepStrictEqual;
  const conflicts = incoming.entries.filter(e => existing.has(e.entryId) && !same(existing.get(e.entryId), e));
  const categoryConflicts = incoming.categories.filter(c => oldCategories.has(c.id) && !same(oldCategories.get(c.id), c));
  if (conflicts.length || categoryConflicts.length) {
    throw Error(`Importen ändrar befintliga poster eller kategorier: ${[...conflicts.map(e => e.entryId), ...categoryConflicts.map(c => `kategori:${c.id}`)].slice(0, 20).join(', ')}. Granska sådana ändringar separat.`);
  }
  const added = incoming.entries.filter(e => !existing.has(e.entryId)).map(e => ({ ...e, reviewStatus: 'draft' }));
  const categories = [...bank.categories, ...incoming.categories.filter(c => !oldCategories.has(c.id))];
  const merged = { ...bank, revision: (bank.revision ?? 1) + 1, categories, entries: [...bank.entries, ...added] };
  assertValid(merged);
  return { merged, added, unchanged: incoming.entries.length - added.length };
}

if (require.main === module) {
  const file = process.argv[2];
  if (!file) throw Error('Usage: npm run content:import -- path/to/package.json [--apply]');
  const result = prepareImport(readBank(), JSON.parse(fs.readFileSync(path.resolve(file), 'utf8')));
  console.log(`${result.added.length} new entries staged as drafts; ${result.unchanged} existing entries unchanged.`);
  if (process.argv.includes('--apply') && result.added.length) {
    fs.writeFileSync(path.join(root, 'src/content/catalog.json'), JSON.stringify(result.merged, null, 2) + '\n');
    console.log('Written to src/content/catalog.json. Review and test before publishing.');
  } else console.log('No changes written.');
}
module.exports = { prepareImport };
