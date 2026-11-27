const fs = require('node:fs');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const report = require('../docs/content-review/icelandic-startbank-clue-proposals-20261127.json');
const src = require('node:path').join(__dirname, '../content/source/');
for (const [file, expected] of Object.entries(report.sourceBlobs)) {
  const bytes = fs.readFileSync(require('node:path').join(__dirname, '..', file));
  const actual = crypto.createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
  assert.equal(actual, expected, file);
}
const bank = (id) => JSON.parse(fs.readFileSync(src + 'icelandic-' + id + '.json', 'utf8')).rows;
const entries = ['01', '02', '04', '06', '16', '21'].flatMap(bank);
const byId = new Map(entries.map(row => [row.entryId, row]));
const grammarIds = ['is.grammar.16.06', 'is.grammar.21.02', 'is.grammar.21.03', 'is.grammar.21.09'];
const locales = ['sv','en','sr','de','es','zh-Hans','ja','ko','fr','fi','nb','da','is'];
const tokens = (text) => ' ' + text.normalize('NFC').toLocaleUpperCase('is-IS').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim() + ' ';
const reveals = (text, row) => row.acceptedAnswers.some(answer => tokens(text).includes(tokens(answer)));

const changes = grammarIds.flatMap(id => {
  const row = byId.get(id);
  const lemma = byId.get(row.baseEntryId);
  return locales.map(locale => {
    const previous = row.pairs[locale].hint;
    const unchangedVague = row.pairs[locale].vagueHint;
    const exercise = '«' + row.context + '»';
    const ending = ' ' + row.displayWord + '. ' + exercise;
    const head = previous.slice(0, -ending.length);
    const prefix = head.slice(0, head.lastIndexOf('. ') + 1);
    const direct = (locale === 'is' ? lemma.hint : lemma.hintTranslations[locale].hint).trim();
    const revised = prefix + ' ' + direct + (/[.!?。！？]$/u.test(direct) ? '' : '.') + ' ' + exercise;
    assert.ok(previous.endsWith(ending), id + '.' + locale);
    assert.ok(prefix.length > 5 && head.startsWith(prefix + ' '), id + '.' + locale);
    assert.ok(reveals(previous, row), id + '.' + locale);
    assert.ok(!reveals(revised, row), id + '.' + locale + ' direct');
    assert.ok(!reveals(unchangedVague, row), id + '.' + locale + ' vague');
    assert.equal(revised.split('___').length, 2, id + '.' + locale);
    assert.notEqual(tokens(revised), tokens(unchangedVague));
    return { entryId: id, answer: row.displayWord, level: row.level, locale, field: 'hint', previous, revised };
  });
});

const vocabularyEdits = [
  ['01.05', 'vagueHint', 'I gårdens fågelhus har hon lämnat ett nyvärpt ägg bland stråna.'],
  ['01.09', 'vagueHint', 'I hagen har någon bökat upp jorden på jakt efter något att äta.'],
  ['02.12', 'vagueHint', 'Från soffan ser du regnet rinna på rutan medan du själv sitter torrt.'],
  ['02.17', 'hint', 'Ett föremål som visar timmar och minuter.'],
  ['02.19', 'vagueHint', 'Här kan dagen börja med upprop och fortsätta med matte före lunch.'],
  ['02.21', 'hint', 'Ett skrivredskap som lämnar streck på papper när du för spetsen över det.'],
  ['02.23', 'hint', 'Ett föremål med handtag eller rem som du kan packa saker i och bära med dig.'],
];
for (const [short, field, revised] of vocabularyEdits) {
  const entryId = 'is.ordinary.' + short;
  const row = byId.get(entryId);
  const pair = row.hintTranslations.sv;
  const previous = pair[field];
  const other = field === 'hint' ? pair.vagueHint : pair.hint;
  assert.equal(row.level, 'medium');
  assert.ok(revised.trim());
  assert.notEqual(revised, previous);
  assert.notEqual(tokens(revised), tokens(other));
  assert.ok(!reveals(revised, row));
  changes.push({ entryId, answer: row.displayWord, level: row.level, locale: 'sv', field, previous, revised });
}
assert.equal(changes.length, 59);
assert.equal(new Set(changes.map(x => [x.entryId, x.locale, x.field].join('/'))).size, 59);
assert.deepEqual(changes, report.changes);
assert.equal(report.review.vocabulary.length, 28);
assert.equal(new Set(report.review.vocabulary.map(item => item.entryId)).size, 28);
for (const item of report.review.vocabulary) assert.equal(byId.get(item.entryId)?.level, 'medium');
console.log('59 pinned text proposals verified (52 grammar, 7 vocabulary) and 28 MED review IDs');
