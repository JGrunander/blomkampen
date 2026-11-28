#!/usr/bin/env node
// Apply a small, guarded patch to the complete catalog on a machine with a checkout.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {isDeepStrictEqual} = require('node:util');

function apply(bank, patch) {
  if (!bank || !Array.isArray(bank.entries) || !Number.isSafeInteger(bank.revision)) throw Error('Invalid catalog or revision');
  if (!patch || patch.version !== 1 || !Array.isArray(patch.changes) || !patch.changes.length) throw Error('Invalid patch');
  const byId = new Map();
  for (const entry of bank.entries) {
    if (!entry.entryId || byId.has(entry.entryId)) throw Error('Missing or duplicate catalog entryId');
    byId.set(entry.entryId, entry);
  }
  const keys = new Set();
  let changed = 0;
  // All guards are checked before any mutation; a conflict rejects the entire patch.
  for (const item of patch.changes) {
    if (!item || typeof item.entryId !== 'string' || !['hint','vagueHint','difficulty','hintTranslations'].includes(item.field) || !Object.hasOwn(item,'before') || !Object.hasOwn(item,'after')) throw Error('Invalid change');
    if (item.field === 'difficulty' && !['easy','hard'].includes(item.after)) throw Error('Invalid difficulty');
    if (['hint','vagueHint'].includes(item.field) && (typeof item.after !== 'string' || !item.after.trim())) throw Error('Invalid clue');
    if (item.field === 'hintTranslations' && (!item.after || typeof item.after !== 'object' || Array.isArray(item.after))) throw Error('Invalid hint translations');
    const key = JSON.stringify([item.entryId,item.field]);
    if (keys.has(key)) throw Error(`Duplicate change: ${item.entryId} ${item.field}`);
    keys.add(key);
    const entry = byId.get(item.entryId);
    if (!entry) throw Error(`Entry not found: ${item.entryId}`);
    const value = entry[item.field];
    if (isDeepStrictEqual(value,item.after)) continue;
    if (!isDeepStrictEqual(value,item.before)) throw Error(`Conflict: ${item.entryId} ${item.field}`);
    changed++;
  }
  if (!changed) return 0;
  for (const item of patch.changes) byId.get(item.entryId)[item.field] = item.after;
  bank.revision++;
  return changed;
}
function main() {
  const [patchPath, catalogArg] = process.argv.slice(2);
  if (!patchPath || process.argv.length > 4) throw Error('Usage: node scripts/apply-word-patch.cjs PATCH.json [CATALOG.json]');
  const catalogPath = path.resolve(catalogArg || path.join(__dirname,'../src/content/catalog.json'));
  const bank = JSON.parse(fs.readFileSync(catalogPath,'utf8'));
  const patch = JSON.parse(fs.readFileSync(patchPath,'utf8'));
  const changed = apply(bank,patch);
  if (changed) {
    const temp = `${catalogPath}.${process.pid}.${crypto.randomBytes(6).toString('hex')}.tmp`;
    try { fs.writeFileSync(temp,JSON.stringify(bank,null,2)+'\n',{flag:'wx',mode:fs.statSync(catalogPath).mode}); fs.renameSync(temp,catalogPath); }
    finally { if (fs.existsSync(temp)) fs.unlinkSync(temp); }
  }
  console.log(`${changed} fields updated; catalog revision ${bank.revision}. Run content build and sync tests before committing.`);
}
if (require.main === module) { try { main(); } catch(e) { console.error(e.message); process.exitCode=1; } }
module.exports = {apply};
