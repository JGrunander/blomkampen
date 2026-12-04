const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const {root, loadTS} = require('./content-tools.cjs');
const {exerciseHint} = loadTS('src/content/exercises.ts');
const read = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
function audit() {
  const bank = read('src/content/published.json');
  const kinds = ['interjection', 'adverbial-expression', 'preposition'];
  const entries = bank.entries.filter(e => e.language === 'da' && e.exerciseType === 'vocabulary' && kinds.includes(e.partOfSpeech));
  assert.equal(entries.length,11);
  const fixes = read('content/source/danish-172.json').rows;
  const locales = Object.keys(bank.languageVariants);
  const pairRows = [];
  for (const entry of entries) {
    const number = entry.entryId.startsWith('danish.expression.') ? 37 : entry.entryId.startsWith('danish.context.') ? 104 : 82;
    const source = `content/source/danish-${number}.json`;
    const data = read(source);
    const old = (data.entries ?? data.rows.map(r => r.entry)).find(e => e.entryId === entry.entryId);
    assert(old && (old.word ?? old.displayWord) === entry.displayWord && old.partOfSpeech === entry.partOfSpeech);
    assert.deepEqual(entry.categoryIds,old.categoryIds);
    const previous = {...(old.pairs ?? old.hintTranslations), da:{hint:old.hint, vagueHint:old.vagueHint}};
    assert.deepEqual(Object.keys(previous).sort(),locales.slice().sort());
    for (const locale of locales) {
      const fix = fixes.find(r => r.entryId === entry.entryId && r.locale === locale);
      if (fix) assert.deepEqual(previous[locale],fix.before);
      const actual = exerciseHint(bank,entry,locale);
      const expected = fix?.after ?? previous[locale];
      // exerciseHint runs in the content loader's VM; compare text fields
      // rather than object prototypes from different JavaScript realms.
      assert.equal(actual.hint,expected.hint);
      assert.equal(actual.vagueHint,expected.vagueHint);
      assert(actual.hint.trim() && actual.vagueHint.trim() && actual.hint !== actual.vagueHint);
      pairRows.push({entryId:entry.entryId,answer:entry.displayWord,partOfSpeech:entry.partOfSpeech,categoryIds:entry.categoryIds,clueLanguage:locale,source:fix?'content/source/danish-172.json':source,originalSource:source,status:fix?'two-text-clarification':'exact-historical-source-match',pairSha256:crypto.createHash('sha256').update(JSON.stringify(actual)).digest('hex')});
    }
  }
  assert.equal(pairRows.length,132);
  assert.equal(pairRows.filter(r=>r.status==='exact-historical-source-match').length,130);
  return {date:new Date().toISOString(),verification:'Historical source reconciliation, with two explicitly recorded text clarifications. No new words, no new semantic acceptance for the130 unchanged pairs, no native-speaker, pupil, audio or device acceptance.',scopedEntries:entries.length,scopedPairs:pairRows.length,unchangedHistoricalPairs:130,newlyClarifiedPairs:2,newEntries:0,byPartOfSpeech:Object.fromEntries(kinds.map(kind=>[kind,entries.filter(e=>e.partOfSpeech===kind).length])),pairRows,wholeDanishAccepted:false,notes:['Preposition is the existing schema tag for the multiword temporal answer GENNEM HELE. This is not a claim that the entire phrase is a single preposition or that all senses are accepted.','No answer variants, levels, categories or historical source files changed.']};
}
module.exports = {audit};
if (require.main === module) {
  const result=audit();
  if(process.argv[2]) fs.writeFileSync(process.argv[2],JSON.stringify(result,null,2)+'\n');
  else console.log(JSON.stringify({entries:result.scopedEntries,pairs:result.scopedPairs,unchanged:result.unchangedHistoricalPairs,clarified:result.newlyClarifiedPairs,newEntries:0,kinds:result.byPartOfSpeech,wholeDanishAccepted:false}));
}
