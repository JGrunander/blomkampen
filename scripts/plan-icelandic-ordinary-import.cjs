const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { isDeepStrictEqual } = require('node:util');

const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const groupBy = (items, key) => {
  const groups = new Map();
  for (const item of items) {
    const group = key(item);
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(item);
  }
  return groups;
};
const plainText = value => typeof value === 'string' && value.trim().length > 0;
const normalized = text => text.normalize('NFC').trim().toLocaleUpperCase('is');
const answerFormFields = [
  'verbForm', 'grammaticalCase', 'adjectiveDegree', 'adjectiveInflection',
  'answerFormInstruction', 'answerFormInstructions',
];

function applyReviewedLinkClues(row, decision) {
  const review = decision?.reviewedClues;
  if (!review) return row;
  if (decision.sourceConceptId !== row.conceptId || review.sourceAnswer !== row.displayWord) return undefined;
  return {
    ...row,
    hint: review.primary?.hint,
    vagueHint: review.primary?.vagueHint,
    hintTranslations: review.hintTranslations,
  };
}

function planIcelandicOrdinaryImport(catalogue, sources, selection) {
  const { entryIds: selected, swedishLinks = {} } = Array.isArray(selection) ? {entryIds: selection} : (selection ?? {});
  if (!Array.isArray(selected) || !swedishLinks || typeof swedishLinks !== 'object' || Array.isArray(swedishLinks)) {
    throw new Error('Expected selected IDs and optional explicit Swedish word links');
  }
  const sourceRows = sources.flatMap(({ sourcePath, rows }) => rows.map(row => ({ sourcePath, row })));
  const rows = groupBy(sourceRows.filter(({ row }) => !Object.hasOwn(row, 'translations')), item => item.row.entryId);
  const sidecars = groupBy(sourceRows.filter(({ row }) => Object.hasOwn(row, 'translations')), item => item.row.entryId);
  const entryIds = groupBy(catalogue.entries, entry => entry.entryId);
  const swedishWords = catalogue.entries.filter(entry => entry.language === 'sv' && entry.reviewStatus === 'published' && entry.exerciseType === 'vocabulary' && !entry.exerciseKey);
  const swedishByConcept = groupBy(swedishWords, entry => entry.conceptId);
  const swedishById = groupBy(swedishWords, entry => entry.entryId);
  const byAnswer = groupBy(catalogue.entries.filter(entry => entry.language === 'is' && entry.exerciseType === 'vocabulary'), entry => normalized(entry.acceptedAnswers[0]));
  const categories = new Map(catalogue.categories.map(category => [category.id, category]));
  const selectedIds = groupBy(selected, id => id);
  const report = { additions: [], clueChanges: [], translationLinkChanges: [], unchanged: [], rejected: [], pendingAnswerForms: [], blockers: [] };
  for (const entryId of Object.keys(swedishLinks).sort()) {
    if (!selectedIds.has(entryId)) report.rejected.push({entryId, reason: 'Swedish link decision is outside the selection'});
  }
  if (!Object.hasOwn(catalogue.languageVariants, 'is')) report.blockers.push('Icelandic language and alphabet are not registered in the target catalogue');
  report.blockers.push('Publication requires the existing independent Icelandic activation review');
  const proposed = [];
  for (const entryId of [...selectedIds.keys()].sort()) {
    const matches = rows.get(entryId) ?? [];
    const reject = (reason, details = {}) => report.rejected.push({ entryId, reason, ...details });
    if (selectedIds.get(entryId).length !== 1 || matches.length > 1) {
      reject('Duplicate stable ID in selection or source', { paths: matches.map(item => item.sourcePath).sort() });
      continue;
    }
    if (!matches.length) { reject('Selected ID is missing from source'); continue; }
    const { row: original, sourcePath } = matches[0];
    const sourceRowSha256 = digest(original);
    const hasDecision = Object.hasOwn(swedishLinks, entryId);
    const decision = swedishLinks[entryId];
    const row = applyReviewedLinkClues(original, decision);
    if (!row) {
      reject('Reviewed clues no longer match the source concept and answer', { sourcePath });
      continue;
    }
    const cluePair = { hint: row.hint, vagueHint: row.vagueHint };
    const validPair = pair => plainText(pair?.hint) && plainText(pair?.vagueHint) && pair.hint.trim() !== pair.vagueHint.trim();
    if (row.language !== 'is' || row.exerciseType !== 'vocabulary' || !plainText(row.conceptId)
        || !plainText(row.partOfSpeech) || !['easy', 'medium', 'hard'].includes(row.level)
        || (row.grammaticalGender !== undefined && !['masculine', 'feminine', 'common', 'neuter'].includes(row.grammaticalGender))
        || (row.grammaticalNumber !== undefined && !['singular', 'plural'].includes(row.grammaticalNumber))
        || !Array.isArray(row.acceptedAnswers) || !row.acceptedAnswers.length || !row.acceptedAnswers.every(plainText) || !plainText(row.displayWord)
        || normalized(row.acceptedAnswers[0]) !== normalized(row.displayWord) || !validPair(cluePair)) {
      reject('Invalid Icelandic vocabulary, answer, level, word class or clue pair', { sourcePath });
      continue;
    }
    const hintTranslations = { ...row.hintTranslations };
    const supportSources = [];
    for (const support of [...(sidecars.get(entryId) ?? [])].sort((a, b) => a.sourcePath.localeCompare(b.sourcePath, 'en'))) {
      const { sourcePath: supportPath, row: patch } = support;
      if (patch.conceptId !== row.conceptId || patch.displayWord !== row.displayWord || !patch.translations || typeof patch.translations !== 'object' || Array.isArray(patch.translations)
          || Object.keys(patch.translations).some(lang => !Object.hasOwn(catalogue.languageVariants, lang))) {
        reject('Support clues do not match the stable ID, concept and answer', { sourcePath: supportPath });
        break;
      }
      const conflictingLanguage = Object.keys(patch.translations).sort().find(lang => Object.hasOwn(hintTranslations, lang) && !isDeepStrictEqual(hintTranslations[lang], patch.translations[lang]));
      if (conflictingLanguage) {
        reject('Conflicting support clue pairs need review', { sourcePath: supportPath, language: conflictingLanguage });
        break;
      }
      Object.assign(hintTranslations, patch.translations);
      supportSources.push({ sourcePath: supportPath, sourceRowSha256: digest(patch) });
    }
    if (supportSources.length !== (sidecars.get(entryId)?.length ?? 0)) continue;
    if (!validPair(hintTranslations.sv) || Object.entries(hintTranslations).some(([lang, pair]) => !Object.hasOwn(catalogue.languageVariants, lang) || !validPair(pair))) {
      reject('Missing or invalid Swedish or other target clue pair', { sourcePath });
      continue;
    }
    const answerForm = Object.fromEntries(answerFormFields.filter(field => Object.hasOwn(row, field)).map(field => [field, row[field]]));
    const instructions = row.answerFormInstructions;
    if (Object.keys(answerForm).length && (
      !plainText(row.answerFormInstruction) || !instructions || typeof instructions !== 'object' || Array.isArray(instructions)
      || instructions.is !== row.answerFormInstruction
      || Object.entries(instructions).some(([lang, text]) => (lang !== 'is' && !Object.hasOwn(catalogue.languageVariants, lang)) || !plainText(text))
      || Object.keys(hintTranslations).some(lang => !Object.hasOwn(instructions, lang))
    )) {
      reject('Missing or invalid answer-form instruction for the word or clue language', { sourcePath });
      continue;
    }
    if (!Array.isArray(row.categoryIds) || !row.categoryIds.length || row.categoryIds.some(id => !categories.has(id))) {
      reject('Missing catalogue category', { sourcePath, categoryIds: row.categoryIds ?? null });
      continue;
    }
    let peers = swedishByConcept.get(row.conceptId) ?? [];
    if (hasDecision) {
      peers = swedishById.get(decision?.targetEntryId) ?? [];
      if (decision?.sourceConceptId !== row.conceptId || !plainText(decision.targetConceptId) || !plainText(decision.targetPrimaryAnswer) || !plainText(decision.reviewReference)
          || peers.length !== 1 || peers[0].conceptId !== decision.targetConceptId || peers[0].acceptedAnswers[0] !== decision.targetPrimaryAnswer
          || peers[0].partOfSpeech !== row.partOfSpeech) {
        reject('Explicit Swedish word link no longer matches the reviewed source and published target', {sourcePath, targetEntryId: decision?.targetEntryId ?? null});
        continue;
      }
    }
    if (peers.length !== 1) {
      reject('Swedish vocabulary link needs an explicit decision', { sourcePath, matches: peers.map(entry => entry.entryId).sort() });
      continue;
    }
    const [peer] = peers;
    const reverse = row.swedishAnswerClue;
    if (reverse !== undefined && (!validPair(reverse) || reverse.swedishEntryId !== peer.entryId || reverse.answer !== peer.acceptedAnswers[0])) {
      reject('Icelandic reverse clue no longer matches the published Swedish answer', {sourcePath, peer: peer.entryId});
      continue;
    }
    const reverseCluePair = reverse === undefined ? cluePair : {hint: reverse.hint, vagueHint: reverse.vagueHint};
    const previousLink = peer.translationEntryIds?.is ?? null;
    if (previousLink !== null && previousLink !== entryId) {
      reject('Swedish word already links to a different Icelandic entry', {sourcePath, peer: peer.entryId, before: previousLink});
      continue;
    }
    const clueBefore = peer.hintTranslations?.is ?? null;
    if (clueBefore && !isDeepStrictEqual(clueBefore, reverseCluePair)) {
      reject('Existing Icelandic clue on the Swedish word needs review', { sourcePath, peer: peer.entryId, before: clueBefore, after: reverseCluePair });
      continue;
    }
    const candidate = {
      entryId, conceptId: row.conceptId, language: 'is', inputAlphabetId: 'is', exerciseType: 'vocabulary', reviewStatus: 'draft',
      displayWord: row.displayWord, acceptedAnswers: row.acceptedAnswers, partOfSpeech: row.partOfSpeech, difficulty: row.level,
      ...(row.grammaticalGender !== undefined && { grammaticalGender: row.grammaticalGender }),
      ...(row.grammaticalNumber !== undefined && { grammaticalNumber: row.grammaticalNumber }),
      ...(instructions && { answerFormInstructions: instructions }),
      categoryIds: row.categoryIds, ...cluePair, hintTranslations, translationEntryIds: { sv: peer.entryId }, source: sourcePath,
    };
    const existing = entryIds.get(entryId) ?? [];
    if (existing.length && (existing.length !== 1 || !Object.entries(candidate).every(([key, value]) => key === 'reviewStatus' || isDeepStrictEqual(value, existing[0][key])))) {
      reject('Stable ID already has different catalogue content', { sourcePath });
      continue;
    }
    proposed.push({ entryId, sourcePath, sourceRowSha256, supportSources, candidate, clueBefore, reverseCluePair, peer, existing, decision, previousLink, answerForm });
  }
  const proposalsByAnswer = groupBy(proposed, item => normalized(item.candidate.acceptedAnswers[0]));
  const proposalsByPeer = groupBy(proposed, item => item.peer.entryId);
  for (const entry of proposed) {
    const { entryId, sourcePath, sourceRowSha256, supportSources, candidate, clueBefore, reverseCluePair, peer, existing, decision, previousLink, answerForm } = entry;
    const answerKey = normalized(candidate.acceptedAnswers[0]);
    const conflicts = [...new Set([...(proposalsByAnswer.get(answerKey) ?? []), ...(byAnswer.get(answerKey) ?? []), ...(proposalsByPeer.get(peer.entryId) ?? [])].map(item => item.entryId))].filter(id => id !== entryId).sort();
    if (conflicts.length) { report.rejected.push({ entryId, sourcePath, reason: 'Primary answer or Swedish link needs deduplication', matches: conflicts }); continue; }
    if (Object.keys(answerForm).length) report.pendingAnswerForms.push({entryId, sourcePath, fields: answerForm});
    if (existing.length) report.unchanged.push(entryId);
    else report.additions.push({ entryId, sourcePath, sourceRowSha256, supportSources, before: null, after: candidate });
    if (!clueBefore) report.clueChanges.push({ entryId: peer.entryId, sourceEntryId: entryId, before: null, after: reverseCluePair });
    if (decision && previousLink === null) report.translationLinkChanges.push({entryId: peer.entryId, language: 'is', before: null, after: entryId, reviewReference: decision.reviewReference});
  }
  if (report.pendingAnswerForms.length) report.blockers.push('Verify the mapped answer-form instructions in gameplay before activation');
  report.rejected.sort((a, b) => a.entryId < b.entryId ? -1 : a.entryId > b.entryId ? 1 : 0);
  return report;
}

if (require.main === module) {
  const [selectionPath, ...sourcePaths] = process.argv.slice(2);
  if (!selectionPath || !sourcePaths.length) throw Error('Usage: node scripts/plan-icelandic-ordinary-import.cjs selection.json source-bank.json [source-bank.json ...]');
  const { root, readBank } = require('./content-tools.cjs');
  const readJson = file => JSON.parse(fs.readFileSync(file, 'utf8'));
  const publishedPath = path.join(root, 'src/content/published.json');
  if (!fs.existsSync(publishedPath)) throw Error('Run npm run content:build before planning Icelandic imports');
  const published = readJson(publishedPath);
  const publishedIds = new Set(published.entries.map(entry => entry.entryId));
  const otherRows = readBank().entries.filter(entry => !publishedIds.has(entry.entryId));
  const catalogue = { ...published, entries: [...published.entries, ...otherRows] };
  const result = planIcelandicOrdinaryImport(catalogue, sourcePaths.map(sourcePath => ({ sourcePath, rows: readJson(sourcePath).rows })), readJson(selectionPath));
  process.stdout.write(JSON.stringify(result, null, 2) + '\n');
  if (result.rejected.length) process.exitCode = 1;
}

module.exports = { applyReviewedLinkClues, planIcelandicOrdinaryImport };
