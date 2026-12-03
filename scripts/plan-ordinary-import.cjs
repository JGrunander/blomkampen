const fs = require('node:fs');
const { isDeepStrictEqual } = require('node:util');
const { readBank, readReviewedBank, validation } = require('./content-tools.cjs');
const examProfiles = require('../src/content/examProfiles.json');

const compareId = (a, b) => a < b ? -1 : a > b ? 1 : 0;

function planOrdinaryImport(base, incoming, { reviewedClueSets = {} } = {}) {
  const changes = [];
  const unchanged = [];
  const rejected = [];
  const baseRevision = base.revision ?? 1;
  const result = () => ({ sourcePackageId: incoming?.packageId ?? null, baseRevision, changes, unchanged, rejected, candidate: null });
  const validate = (bank, source) => {
    const clueSets = { ...reviewedClueSets, ...bank?.clueSets };
    const { issues } = validation.validatePackage(bank && Object.keys(clueSets).length ? { ...bank, clueSets } : bank);
    for (const { entryId, field, message } of issues) {
      rejected.push({ source, id: entryId ?? null, field, reason: message });
    }
  };
  validate(base, 'base');
  if (rejected.length) return result();
  if (!Array.isArray(incoming?.entries) || !Array.isArray(incoming?.categories) || !incoming.languageVariants) {
    validate(incoming, 'incoming');
    return result();
  }
  if (incoming.clueSets !== undefined && (!incoming.clueSets || typeof incoming.clueSets !== 'object' || Array.isArray(incoming.clueSets))) {
    rejected.push({ source: 'incoming', field: 'clueSets', reason: 'Expected a dictionary of shared clues' });
    return result();
  }
  const packageFields = new Set(['schemaVersion', 'packageId', 'status', 'revision', 'baseRevision', 'languageVariants', 'categories', 'clueSets', 'entries']);
  for (const field of Object.keys(incoming).sort(compareId)) {
    if (!packageFields.has(field)) rejected.push({ source: 'incoming', field, reason: 'Unsupported package field', incoming: incoming[field] });
  }
  // An import can refer to an already registered category or published translation.
  // Keep the original arrays so the validator still catches duplicates in the package.
  const mentionedIds = new Set(incoming.entries.map(entry => entry?.entryId));
  const peerIds = new Set(incoming.entries.flatMap(entry => Object.values(entry?.translationEntryIds ?? {})));
  const incomingCategories = new Set(incoming.categories.map(category => category?.id));
  validate({
    ...incoming,
    categories: [...incoming.categories, ...base.categories.filter(category => !incomingCategories.has(category.id))],
    clueSets: { ...base.clueSets, ...incoming.clueSets },
    entries: [...incoming.entries, ...base.entries.filter(entry => peerIds.has(entry.entryId) && !mentionedIds.has(entry.entryId))],
  }, 'incoming');
  if (rejected.length) return result();
  if (incoming.baseRevision !== undefined && incoming.baseRevision !== baseRevision) {
    rejected.push({ source: 'incoming', field: 'baseRevision', reason: 'Catalogue changed since export' });
    return result();
  }

  function mergeMetadata(field, before, after, allowNew = true) {
    const merged = new Map(Object.entries(before));
    for (const id of Object.keys(after).sort(compareId)) {
      const existing = merged.get(id);
      if (existing === undefined && allowNew) {
        merged.set(id, after[id]);
        changes.push({ field, id, action: 'add' });
      } else if (!isDeepStrictEqual(existing, after[id])) {
        rejected.push({ source: 'incoming', id, field, reason: 'Metadata needs an explicit review', before: existing ?? null, incoming: after[id] });
      }
    }
    return Object.fromEntries(merged);
  }

  mergeMetadata('languageVariants', base.languageVariants, incoming.languageVariants, false);
  const categoryMap = bank => Object.fromEntries(bank.categories.map(category => [category.id, category]));
  const categories = Object.values(mergeMetadata('categories', categoryMap(base), categoryMap(incoming)));
  const sourceClueSets = new Map(Object.entries(incoming.clueSets ?? {}));
  for (const [id, value] of sourceClueSets) {
    if (!Object.hasOwn(base.clueSets ?? {}, id) && Object.hasOwn(reviewedClueSets, id)) {
      if (!isDeepStrictEqual(reviewedClueSets[id], value)) {
        rejected.push({ source: 'incoming', id, field: 'clueSets', reason: 'Existing reviewed clue set needs an explicit review', before: reviewedClueSets[id], incoming: value });
      }
      sourceClueSets.delete(id);
    }
  }
  const clueSets = mergeMetadata('clueSets', base.clueSets ?? {}, Object.fromEntries(sourceClueSets));
  const stored = new Map(base.entries.map(entry => [entry.entryId, entry]));
  const additions = [];
  const byAnswer = new Map();
  const isOrdinary = entry => entry.exerciseType === 'vocabulary' && !entry.exerciseKey &&
    !entry.geoEntityId && !entry.requiredMediaId && !entry.categoryIds.some(id => Object.hasOwn(examProfiles, id));
  function answerKey(entry) {
    const { language, acceptedAnswers } = entry;
    return `${language}\0${validation.normalizeAnswer(acceptedAnswers[0], language, base.languageVariants[language].locale)}`;
  }
  function recordAnswer(entry) {
    const key = answerKey(entry);
    const ids = byAnswer.get(key) ?? [];
    ids.push(entry.entryId);
    byAnswer.set(key, ids);
  }
  base.entries.filter(isOrdinary).forEach(recordAnswer);

  for (const entry of [...incoming.entries].sort((a, b) => compareId(a.entryId, b.entryId))) {
    const id = entry.entryId;
    if (!isOrdinary(entry) || !Object.hasOwn(base.languageVariants, entry.language)) {
      rejected.push({ source: 'incoming', id, field: 'exerciseType', reason: 'Use the adapter for this exercise type or language' });
      continue;
    }
    const existing = stored.get(id);
    if (existing) {
      if (isDeepStrictEqual(existing, { ...entry, reviewStatus: existing.reviewStatus })) {
        unchanged.push(id);
      } else {
        rejected.push({ source: 'incoming', id, field: 'entryId', reason: 'Stable ID already has different content', before: existing, incoming: entry });
      }
      continue;
    }
    if (!entry.partOfSpeech || !entry.vagueHint?.trim() || entry.hint.trim() === entry.vagueHint.trim()) {
      rejected.push({ source: 'incoming', id, field: 'clues', reason: 'Provide a word class and both distinct clues' });
      continue;
    }
    const sameAnswer = byAnswer.get(answerKey(entry));
    if (sameAnswer?.length) {
      rejected.push({ source: 'incoming', id, field: 'acceptedAnswers', reason: 'Primary answer needs a duplicate or distinct-meaning review', matches: [...sameAnswer].sort(compareId) });
      continue;
    }
    const draft = { ...entry, reviewStatus: 'draft' };
    additions.push(draft);
    changes.push({ field: 'entries', id, action: 'add-draft' });
    recordAnswer(draft);
  }

  if (rejected.length) return result();
  if (!changes.length) return { ...result(), candidate: base };
  const candidate = { ...base, revision: baseRevision + 1, categories, entries: [...base.entries, ...additions] };
  if (Object.keys(clueSets).length) candidate.clueSets = clueSets;
  validate(candidate, 'candidate');
  return rejected.length ? result() : { ...result(), candidate };
}

if (require.main === module) {
  const [file, mode, ...rest] = process.argv.slice(2);
  if (!file || (mode !== undefined && mode !== '--candidate') || rest.length) {
    throw Error('Usage: node scripts/plan-ordinary-import.cjs path/to/package.json [--candidate]');
  }
  const { candidate, ...report } = planOrdinaryImport(readBank(), JSON.parse(fs.readFileSync(file, 'utf8')), {
    reviewedClueSets: readReviewedBank().clueSets,
  });
  const output = mode === '--candidate' && candidate ? candidate : { ...report, candidateReady: Boolean(candidate) };
  process.stdout.write(JSON.stringify(output, null, 2) + '\n');
  if (report.rejected.length) process.exitCode = 1;
}

module.exports = { planOrdinaryImport };
