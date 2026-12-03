const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { isDeepStrictEqual } = require('node:util');
const { compileSources } = require('./icelandic-source-01.cjs');
const { compileGrammar } = require('./icelandic-grammar-source-05.cjs');
const { planIcelandicOrdinaryImport } = require('./plan-icelandic-ordinary-import.cjs');
const loadModule = require('./load-content-module.cjs');

const root = path.resolve(__dirname, '..');
const sourceFolder = 'content/source';
const reviewFolder = 'docs/content-review';
const referenceId = 'is.grammar.05.01';
const stage = 'ordinary-grammar-source-candidate-not-runtime';

const normalize = text => text.normalize('NFC').trim().toLocaleUpperCase('is-IS');
const tokens = text => normalize(text).match(/[\p{L}\p{M}]+/gu) ?? [];
const oneBlank = text => typeof text === 'string' &&
  (text.match(/_+/g) ?? []).filter(gap => gap.length >= 3).join('') === '___';

function onlyMatch(rows, predicate, description) {
  const matches = rows.filter(predicate);
  assert(matches.length === 1, description + ' (' + matches.length + ' records)');
  return matches[0];
}

function countBy(rows, key) {
  const counts = new Map();
  for (const row of rows) {
    const value = key(row);
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return counts;
}

function readFoodPluralInputs(rootDir = root) {
  const read = filename => JSON.parse(fs.readFileSync(path.join(rootDir, filename), 'utf8'));
  const publishedPath = 'src/content/published.json';
  assert(fs.existsSync(path.join(rootDir, publishedPath)), 'Run npm run content:build first');
  const catalogue = read(publishedPath);
  const blocks = '01 02 03 04 06 07 08 09 11 14 15 18 19 22'.split(' ');
  const sources = blocks.map(block => {
    const sourcePath = sourceFolder + '/icelandic-' + block + '.json';
    return { sourcePath, ...read(sourcePath) };
  });
  const vocabulary = compileSources(sources, catalogue);
  const selection = read(reviewFolder + '/icelandic-ordinary-swedish-links.json');
  const vocabularyPlan = planIcelandicOrdinaryImport(catalogue, sources, {
    entryIds: vocabulary.entries.map(entry => entry.entryId),
    swedishLinks: selection.swedishLinks,
  });
  return {
    catalogue, vocabulary,
    frozenGrammar: ['05', '10', '12', '16', '21'].flatMap(block => read(sourceFolder + '/icelandic-' + block + '.json').rows),
    linkedParentIds: new Set([...vocabularyPlan.additions.map(entry => entry.entryId), ...vocabularyPlan.unchanged]),
    rows: read(sourceFolder + '/icelandic-24-food-plurals-20261122.json').rows,
    supplements: ['nb-de-es-20261122', 'sr-fr-fi-da-20261123', 'zh-ja-ko-20261123']
      .map(suffix => read(sourceFolder + '/icelandic24-food-hints-' + suffix + '.json').rows),
    forms: read(reviewFolder + '/icelandic24-food-plural-bin-20261123.json').rows,
    overlap: read(reviewFolder + '/icelandic24-food-plural-overlap-20261123.json').rows,
    corrections: read(reviewFolder + '/icelandic24-food-invariant-plural-prompt-corrections-20261123.json').changes,
    reference: onlyMatch(read(sourceFolder + '/icelandic-05.json').rows, row => row.entryId === referenceId,
      'Missing or duplicate reference exercise'),
  };
}

function collectPairs(food, input) {
  const pairs = { ...food.hints };
  for (const supplement of input.supplements) {
    const row = onlyMatch(supplement, item => item.sourceEntryId === food.entryId, 'Missing or duplicate clue sidecar');
    assert(row.conceptId === food.conceptId && row.singular === food.singular && row.plural === food.displayWord,
      'Clue sidecar refers to a different word or form');
    for (const [locale, pair] of Object.entries(row.hints)) {
      assert(!Object.hasOwn(pairs, locale), 'Duplicate clue locale ' + locale);
      pairs[locale] = pair;
    }
  }
  assert(isDeepStrictEqual(Object.keys(pairs).sort(), [...input.vocabulary.clueLocales].sort()),
    'Clue locales differ from the target bank');
  return pairs;
}

function draftRow(food, input) {
  const { vocabulary, linkedParentIds, forms, overlap, corrections, reference } = input;
  assert(food.exerciseType === 'grammar-plural' && food.wordLanguage === 'is' && food.locale === 'is-IS',
    'Unexpected source exercise or language');
  const parent = onlyMatch(vocabulary.entries, entry =>
    entry.partOfSpeech === 'noun' && entry.displayWord === food.singular, 'Expected one staged noun parent');
  assert(linkedParentIds.has(parent.entryId), 'The noun parent has no reviewed Swedish counterpart');

  const form = onlyMatch(forms, item => item.entryId === food.entryId, 'Missing or duplicate BÍN form record');
  assert(form.formStatus === 'exact' && form.gender === parent.grammaticalGender &&
    typeof form.sha256 === 'string' && /^[a-f0-9]{64}$/.test(form.sha256) &&
    typeof form.url === 'string' && form.url.startsWith('https://bin.arnastofnun.is/'),
  'BÍN record needs form, gender or provenance review');
  assert(Array.isArray(food.acceptedAnswers) && food.acceptedAnswers.length === 1 &&
    food.acceptedAnswers[0] === food.displayWord, 'Review alternative answers before using the single-answer compiler');
  assert(form.forms.Eintala.some(answer => normalize(answer) === food.singular) &&
    form.forms.Fleirtala.some(answer => normalize(answer) === food.displayWord), 'Facit disagrees with the BÍN record');

  const decision = onlyMatch(overlap, item => item.entryId === food.entryId, 'Missing or duplicate overlap review');
  assert(decision.conceptId === food.conceptId && decision.singular === food.singular,
    'Overlap record refers to a different word');
  const variant = onlyMatch(decision.matches, item => item.parentLemma === food.singular &&
    isDeepStrictEqual(item.sharedAcceptedAnswers.map(normalize), food.acceptedAnswers),
  'Choose one documented prior context and resolve any aliases');
  const invariant = food.singular === food.displayWord;
  let context = variant.prompt;
  if (invariant) {
    const correction = onlyMatch(corrections, item => item.entryId === food.entryId, 'Missing or duplicate invariant-form correction');
    assert(correction.conceptId === food.conceptId && isDeepStrictEqual(food.prompt, correction.replacementPrompt),
      'Invariant prompt differs from the saved masking decision');
    context = correction.replacementPrompt.is.split('. ').at(-1);
  }
  assert(oneBlank(context) && !tokens(context).includes(food.displayWord), 'Expected one masked gap without the answer');

  const clues = collectPairs(food, input);
  const pairs = {};
  const anchors = {};
  for (const locale of vocabulary.clueLocales) {
    const { direct, vague } = clues[locale];
    assert(typeof direct === 'string' && direct.trim() && typeof vague === 'string' && vague.trim() &&
      direct.trim() !== vague.trim(), 'Missing or identical clues for ' + locale);
    const template = reference.pairs[locale];
    const anchor = locale === 'is' ? parent.vagueHint : parent.hintTranslations[locale].vagueHint;
    const hint = invariant ? context : template.hint
      .replace(reference.parentLemma, () => food.singular).replace(reference.context, () => context);
    const vagueHint = template.vagueHint.replace(reference.context, () => context)
      .replace(reference.reusedSemanticFragments[locale], () => anchor);
    pairs[locale] = { hint: hint + '\n' + direct, vagueHint: vagueHint + '\n' + vague };
    anchors[locale] = anchor;
    assert(Object.values(pairs[locale]).every(clue => oneBlank(clue) && !tokens(clue).includes(food.displayWord)),
      'Answer visible or gap repeated in ' + locale);
  }

  return {
    recoveryPath: variant.path,
    row: {
      entryId: variant.entryId, baseEntryId: parent.entryId, parentLemma: food.singular,
      displayWord: food.displayWord, acceptedAnswers: [...food.acceptedAnswers], partOfSpeech: 'noun',
      kind: 'noun-plural', exerciseType: 'grammar-completion', target: { ...reference.target },
      context, level: food.level, levelReason: food.levelReason, pairs, reusedSemanticFragments: anchors,
      primaryFormEvidence: { read: true, url: form.url, location: 'Saved BÍN form table with digest ' + form.sha256 },
    },
  };
}

function planFoodPlurals(input, existingDrafts = []) {
  const { catalogue, vocabulary, rows, reference, frozenGrammar } = input;
  const sourceCounts = countBy(rows, row => row.entryId);
  const matches = [];
  const rejected = [];
  const reject = (sourceId, reason) => rejected.push({ sourceId, reason });
  for (const food of [...rows].sort((a, b) => a.entryId.localeCompare(b.entryId, 'en'))) {
    if (sourceCounts.get(food.entryId) !== 1) {
      if (!rejected.some(item => item.sourceId === food.entryId)) reject(food.entryId, 'Duplicate source ID');
      continue;
    }
    try {
      matches.push({ sourceId: food.entryId, ...draftRow(food, input) });
    } catch (error) {
      if (error.code !== 'ERR_ASSERTION') throw error;
      reject(food.entryId, error.message);
    }
  }

  const targetCounts = countBy(matches, item => item.row.entryId);
  const nounCounts = countBy(matches, item => item.row.baseEntryId);
  const additions = [];
  const unchanged = [];
  for (const match of matches) {
    const { sourceId, row, recoveryPath } = match;
    if (targetCounts.get(row.entryId) > 1 || nounCounts.get(row.baseEntryId) > 1) {
      reject(sourceId, 'Duplicate target ID or plural for the same noun');
      continue;
    }
    const existing = [...frozenGrammar, ...existingDrafts].filter(entry => entry.entryId === row.entryId ||
      (entry.baseEntryId === row.baseEntryId && isDeepStrictEqual(entry.target, row.target)));
    if (catalogue.entries.some(entry => entry.entryId === row.entryId) ||
      (existing.length && (existing.length !== 1 || !isDeepStrictEqual(existing[0], row)))) {
      reject(sourceId, 'Target ID or noun plural already exists with different content: ' + row.entryId);
      continue;
    }
    let compiled;
    try {
      [compiled] = compileGrammar({
        stage, wordLanguage: 'is', publishedEntries: 0, visibleInLanguageOptions: false, clueLocales: vocabulary.clueLocales,
        stagedEntries: 1, newNativePairs: 1, newSupportPairs: vocabulary.clueLocales.length - 1,
        sourcePairs: vocabulary.clueLocales.length, rows: [row],
      }, vocabulary, catalogue).entries;
    } catch (error) {
      if (error.code !== 'ERR_ASSERTION') throw error;
      reject(sourceId, error.message);
      continue;
    }
    const validate = loadModule('src/content/validation.ts').validatePackage;
    const categories = catalogue.categories.filter(category => compiled.categoryIds.includes(category.id))
      .map(category => ({ ...category, labels: { ...category.labels, is: 'Matur og eldhús' } }));
    const result = validate({
      schemaVersion: 1, packageId: 'icelandic-food-plurals-dry-run', status: 'draft',
      languageVariants: { ...catalogue.languageVariants, is: { ...vocabulary.languageDefinition, script: 'Latn' } },
      categories, entries: [{ ...compiled, difficulty: compiled.difficulty === 'easy' ? 'easy' : 'hard' }],
    }, { allowIcelandicDraft: true });
    if (!result.valid) {
      reject(sourceId, JSON.stringify(result.issues));
      continue;
    }
    if (existing.length) unchanged.push({ sourceId, entryId: row.entryId });
    else additions.push({ sourceId, recoveryPath, before: null, after: row });
  }
  rejected.sort((a, b) => a.sourceId.localeCompare(b.sourceId, 'en'));
  return {
    dryRun: true, referenceId: reference.entryId,
    blockers: ['Verify original recovery rows and approved IDs before saving any import',
      'Independent Icelandic, speech and device review is still required for activation'],
    additions, unchanged, rejected,
  };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  assert(!args.length || (args.length === 2 && args[0] === '--against'),
    'Usage: node scripts/plan-icelandic-food-plurals.cjs [--against file-with-grammar-source-rows.json]');
  const existing = args.length ? JSON.parse(fs.readFileSync(args[1], 'utf8')) : [];
  assert(Array.isArray(existing), 'Expected an array of existing grammar source rows');
  const plan = planFoodPlurals(readFoodPluralInputs(), existing);
  process.stdout.write(JSON.stringify(plan, null, 2) + '\n');
}

module.exports = { planFoodPlurals, readFoodPluralInputs };
