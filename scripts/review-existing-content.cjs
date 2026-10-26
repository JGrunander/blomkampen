const fs = require('node:fs');
const path = require('node:path');

/** Editorial migration only: preserve answers, levels, categories and unrelated clues. */
function applyCorrections(bank, corrections) {
  const entries = new Map(bank.entries.map(entry => [entry.entryId, entry]));
  let changes = 0;
  const assign = (target, key, value) => {
    if (value !== undefined && target[key] !== value) {
      target[key] = value;
      changes++;
    }
  };
  for (const correction of corrections) {
    const entry = entries.get(correction.entryId);
    if (!entry || entry.conceptId !== correction.conceptId || entry.displayWord !== correction.displayWord) {
      throw new Error('Editorial correction no longer matches entry: ' + correction.entryId);
    }
    for (const key of ['hint', 'vagueHint']) assign(entry, key, correction[key]);
    // Keep stored translations consistent with the reviewed peer. Never guess
    // relationships for independent grammar exercises or legacy variants.
    for (const other of bank.entries) {
      if (other.conceptId !== entry.conceptId || other.exerciseKey || entry.exerciseKey) continue;
      const linked = other.translationEntryIds?.[entry.language];
      if (linked && linked !== entry.entryId) continue;
      const translated = other.hintTranslations?.[entry.language];
      if (translated) for (const key of ['hint', 'vagueHint']) assign(translated, key, correction[key]);
    }
  }
  return changes;
}
function applyToCatalog(root = path.resolve(__dirname, '..')) {
  const catalogPath = path.join(root, 'src/content/catalog.json');
  const bank = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  const corrections = JSON.parse(fs.readFileSync(path.join(root, 'content/source/existing-hint-corrections.json'), 'utf8'));
  const changes = applyCorrections(bank, corrections);
  if (changes) {
    bank.revision = (bank.revision ?? 1) + 1;
    fs.writeFileSync(catalogPath, JSON.stringify(bank, null, 2) + '\n');
    console.log('Existing-content review: ' + changes + ' clue fields corrected.');
  }
  return changes;
}
module.exports = { applyCorrections, applyToCatalog };
if (require.main === module) applyToCatalog();
