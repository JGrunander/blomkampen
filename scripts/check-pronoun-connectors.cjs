// Exercise the real runtime, clue resolver and menu, including native grammar distinctions.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const assert = require('node:assert/strict'), ts = require('typescript');
const root = path.resolve(__dirname, '..'), cache = new Map();
function load(file) {
  file = path.resolve(file); if (!path.extname(file)) file += '.ts';
  if (cache.has(file)) return cache.get(file);
  if (file.endsWith('.json')) return JSON.parse(fs.readFileSync(file, 'utf8'));
  const exports = {}; cache.set(file, exports);
  const compiled = ts.transpileModule(fs.readFileSync(file, 'utf8'), {compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true}});
  const requireLocal = name => load(name.startsWith('@/') ? path.join(root, 'src', name.slice(2)) : path.resolve(path.dirname(file), name));
  vm.runInNewContext(compiled.outputText, {exports, require: requireLocal, Intl}, {timeout: 10000, filename: file});
  return exports;
}
const {publishedCatalog: bank, publishedWords} = load(path.join(root, 'src/content/runtime.ts'));
const {exerciseHint, equivalentEntry} = load(path.join(root, 'src/content/exercises.ts'));
const {wordMatchesFilter} = load(path.join(root, 'src/utils/wordSelection.ts'));
const {buildCategoryMenu} = load(path.join(root, 'src/content/categoryMenu.ts'));
const {validatePackage} = load(path.join(root, 'src/content/validation.ts'));
const source = JSON.parse(fs.readFileSync(path.join(root, 'content/source/pronoun-connectors-2026-11-03.json'), 'utf8'));
const languages = Object.keys(bank.languageVariants), ids = new Set(source.entries.map(e => e.entryId));
const wordsByLanguage = Object.fromEntries(languages.map(l => [l, publishedWords(l)]));
const menusByLanguage = Object.fromEntries(languages.map(l => [l, buildCategoryMenu(l)]));
const added = bank.entries.filter(e => ids.has(e.entryId));
assert.equal(added.length, 90);
let clueLookups = 0;
const fold = s => s.normalize('NFC').toLocaleLowerCase();
for (const e of added) {
  assert.equal((e.exercisePrompt.match(/___/g) || []).length, 1, e.entryId);
  assert.equal(e.practiceKind, 'sentence-completion');
  assert.equal(e.exerciseKey, e.entryId);
  assert.equal(e.conceptId, e.entryId);
  const original = source.entries.find(s => s.entryId === e.entryId);
  assert.deepEqual(Array.from(e.acceptedAnswers), original.acceptedAnswers);
  // The target spelling may not be printed in the sentence itself.
  const prompt = fold(e.exercisePrompt.replace('___', ''));
  const answer = fold(e.acceptedAnswers[0]);
  if (['zh-Hans', 'ja', 'ko'].includes(e.language)) assert.ok(!prompt.includes(answer), e.entryId + ' reveals target');
  else assert.ok(!prompt.split(/[^\p{L}]+/u).includes(answer), e.entryId + ' reveals target');
  for (const language of languages) {
    const pair = exerciseHint(bank, e, language);
    assert.ok(pair?.hint && pair.vagueHint && pair.hint !== pair.vagueHint, e.entryId + ' ' + language);
    assert.ok(pair.hint.endsWith('\n' + e.exercisePrompt));
    assert.ok(pair.vagueHint.endsWith('\n' + e.exercisePrompt));
    if (language !== e.language) assert.equal(equivalentEntry(bank, e, language), null, 'Do not invent interchangeable grammar translations');
    clueLookups++;
  }
  const native = exerciseHint(bank, e, e.language);
  assert.equal(e.hint, native.hint); assert.equal(e.vagueHint, native.vagueHint);
  const word = wordsByLanguage[e.language].find(w => w.entryId === e.entryId);
  assert.ok(word && wordMatchesFilter(word, {type: 'wordclass', wordClass: e.partOfSpeech}));
  assert.ok(menusByLanguage[e.language].classes.some(o => o.filter.wordClass === e.partOfSpeech));
  if (['zh-Hans', 'ja', 'ko'].includes(e.language)) assert.equal(e.answerUnits.join(''), e.acceptedAnswers[0]);
}
assert.equal(added.filter(e => e.partOfSpeech === 'pronoun').length, 54);
assert.equal(added.filter(e => e.language === 'ko' && e.partOfSpeech === 'adverb').length, 4);
assert.equal(added.filter(e => e.language === 'sv' && e.partOfSpeech === 'subjunction').length, 1);
for (const l of languages) {
  const entries = added.filter(e => e.language === l);
  assert.equal(entries.length, 10);
  for (const level of ['easy', 'hard']) assert.ok(entries.some(e => e.difficulty === level));
}
// Closed-class capacity is distinct contexts, not a claim of 100 different pronouns.
function capacity(words, wordClass, language) {
  const entries = words.filter(w => wordMatchesFilter(w, {type: 'wordclass', wordClass}));
  const uniqueContexts = new Set(entries.map(w => w.word + '\0' + w.hint)).size;
  return {exercises: entries.length, uniqueAnswers: new Set(entries.map(w => w.word.toLocaleLowerCase(language))).size, uniqueContexts, targetContexts: 100, remainingContexts: Math.max(0, 100 - uniqueContexts)};
}
const counts = {};
for (const language of languages) {
  const words = wordsByLanguage[language];
  const classes = language === 'sv' ? ['pronoun', 'conjunction', 'subjunction'] : language === 'ko' ? ['pronoun'] : ['pronoun', 'conjunction'];
  counts[language] = Object.fromEntries(classes.map(c => [c, {before: capacity(words.filter(w => !ids.has(w.entryId)), c, language), after: capacity(words, c, language)}]));
}
const fixture = {...bank, packageId: 'pronoun-connectors-check', status: 'draft', entries: added};
const validation = validatePackage(fixture);
assert.ok(validation.valid, JSON.stringify(validation.issues));
const broken = {...fixture, clueSets: {...fixture.clueSets}};
delete broken.clueSets['expansion.pronoun.question-person'];
assert.equal(validatePackage(broken).valid, false);
assert.equal(exerciseHint(broken, added.find(e => e.supportClueKey === 'expansion.pronoun.question-person'), 'en'), null);
const report = {blockId: source.blockId, addedEntries: added.length, pronounEntries: 54, connectorContexts: 36, clueLanguageLookups: clueLookups, clueTextsResolved: clueLookups * 2, publishedEntries: bank.entries.length, counts};
console.log(JSON.stringify(report, null, 2));
