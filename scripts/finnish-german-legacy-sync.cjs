const assert = require('node:assert/strict');
const fs = require('node:fs');
const {readReviewedBank, loadTS} = require('./content-tools.cjs');
const {auditBank} = require('./audit-existing-content.cjs');

// An explicit level identifies a new entry; the other rows reuse the word bank.
const rows = [
  ['slava-table','SLAVA-FESTTAFEL','SLAVAN JUHLAPÖYTÄ','hard','noun'],
  ['ivan-day','IVANJDAN','IVANJDAN','hard','proper-noun'],
  ['0446','LAMM','KARITSA'],
  ['0447','WOLLE','VILLA','easy','noun'],
  ['0448','STERN','TÄHTI'],
  ['0449','SPINNE','HÄMÄHÄKKI'],
  ['0450','BUS','BUSSI'],
  ['0451','EICHHÖRNCHEN','ORAVA'],
  ['0452','SONNENSCHEIN','AURINGONPAISTE'],
  ['0453','TROLLMUTTER','PEIKKOÄITI','medium','noun'],
  ['0454','FUCHS','KETTU'],
  ['0455','WEIHNACHTSMANN','JOULUPUKKI'],
  ['0456','BÄR','KARHU'],
  ['0457','KONDITOR','KONDIITTORI','hard','noun'],
  ['0458','MOND','KUU'],
  ['0459','BRUDER','MUNKKI','medium','noun'],
  ['0460','PIPPI','PEPPI PITKÄTOSSU','hard','proper-noun'],
];

// The German clue uses the monastic sense, while several of the old peers
// describe a sibling. Keep the Finnish monk in its own semantic concept.
const monk = {
  fi:['Luostarissa uskonnollisen yhteisön jäsenenä elävä mies.','Hän voi elää luostarissa, jossa rukous ja yhteinen työ rytmittävät päivää.'],
  sv:['Man som lever i ett kloster och tillhör dess religiösa gemenskap.','Bön och gemensamt arbete kan sätta rytmen för hans dag i klostret.'],
  en:['A man who lives in a monastery as part of a religious community.','Prayer and shared work may mark the hours of his day.'],
  sr:['Мушкарац који живи у манастиру као члан верске заједнице.','Молитва и заједнички рад могу да одреде ритам његовог дана.'],
  es:['Hombre que vive en un monasterio como parte de una comunidad religiosa.','La oración y el trabajo en común pueden marcar el ritmo de su día.'],
  fr:['Homme qui vit dans un monastère au sein d’une communauté religieuse.','La prière et le travail collectif peuvent rythmer sa journée.'],
};

const applying = process.argv[2] === 'apply';
const reviewPath = 'src/content/reviews/finnish-continuation-04-2026-11-06.json';
const levelPath = 'src/content/word-levels-finnish-continuation.json';
const published = JSON.parse(fs.readFileSync('src/content/published.json'));
const bank = applying ? readReviewedBank() : published;
const review = JSON.parse(fs.readFileSync(reviewPath));
const levels = JSON.parse(fs.readFileSync(levelPath));
const {exerciseHint, equivalentEntry} = loadTS('src/content/exercises.ts');
const languages = Object.keys(bank.languageVariants);
const remaining = bank.entries.filter(e => e.language === 'de' && e.exerciseType === 'vocabulary' &&
  e.reviewStatus === 'published' && !e.entryId.startsWith('exam.') && !equivalentEntry(bank,e,'fi'));
if (applying) assert.deepEqual(remaining.map(e => e.entryId).sort(), rows.map(([key]) => 'shared.next.' + key + '.de').sort());
else assert.equal(remaining.length, 0);

let lookups = 0;
for (const [key, german, finnish, level, partOfSpeech] of rows) {
  const id = 'shared.next.' + key + '.de';
  const source = bank.entries.find(e => e.entryId === id);
  assert.equal(source.acceptedAnswers[0], german, id);
  const matches = bank.entries.filter(e => e.language === 'fi' && e.exerciseType === 'vocabulary' &&
    e.reviewStatus === 'published' && e.acceptedAnswers.includes(finnish));
  if (applying) {
    let targetId;
    let finnishPair;
    if (level) {
      assert.equal(matches.length, 0, finnish);
      const conceptId = key === '0459' ? 'sync.fi.nursery.monastic-brother' : source.conceptId;
      targetId = conceptId + '.fi';
      const clues = Object.fromEntries(languages.map(lang => {
        const override = key === '0459' ? monk[lang] : undefined;
        const pair = override ? {hint:override[0], vagueHint:override[1]} : exerciseHint(bank, source, lang);
        assert.ok(pair?.hint && pair.vagueHint && pair.hint !== pair.vagueHint, id + ' ' + lang);
        return [lang,pair];
      }));
      if (key === '0447') clues.fi = {...clues.fi,vagueHint:'Keritsemisen jälkeen tästä voi lopulta tulla lämmin neule.'};
      const {fi, ...hintTranslations} = clues;
      finnishPair = fi;
      review.entries.push({
        entryId:targetId, conceptId, language:'fi', categoryIds:source.categoryIds,
        displayWord:finnish, acceptedAnswers:[finnish], ...fi, hintTranslations,
        exerciseType:'vocabulary', reviewStatus:'published', inputAlphabetId:'fi',
        difficulty:level === 'easy' ? 'easy' : 'hard', partOfSpeech, partOfSpeechReviewed:true,
        learningGoals:[],
      });
      levels.fi[targetId] = {word:finnish, level};
    } else {
      assert.equal(matches.length, 1, finnish);
      targetId = matches[0].entryId;
      finnishPair = exerciseHint(bank, matches[0], 'fi');
    }
    const previous = review.patches[id];
    if (previous) assert.equal(previous.expectedAnswer, german);
    review.patches[id] = {expectedAnswer:german,changes:{
      ...previous?.changes, translationEntryIds:{...source.translationEntryIds, fi:targetId},
      hintTranslations:{...source.hintTranslations, fi:finnishPair},
    }};
  } else {
    assert.equal(matches.length, 1, finnish);
    const target = equivalentEntry(bank, source, 'fi');
    assert.equal(target?.entryId, matches[0].entryId, id);
    const pair = exerciseHint(bank, source, 'fi');
    assert.equal(pair?.hint, target.hint, id);
    assert.equal(pair?.vagueHint, target.vagueHint, id);
    if (level) assert.equal(levels.fi[target.entryId].level, level);
    lookups++;
    for (const lang of languages) {
      const clue = exerciseHint(bank, target, lang);
      assert.ok(clue?.hint && clue.vagueHint && clue.hint !== clue.vagueHint, target.entryId + ' ' + lang);
      lookups++;
    }
  }
}
if (applying) {
  fs.writeFileSync(reviewPath, JSON.stringify(review) + '\n');
  fs.writeFileSync(levelPath, JSON.stringify(levels, null, 2) + '\n');
} else {
  const audit = auditBank(published).summary;
  console.log({linked:rows.length, newEntries:rows.filter(row => row[3]).length, lookups,
    remainingGermanVocabulary:remaining.length, published:audit.entries, vocabulary:audit.vocabularyEntries,
    otherLanguageAuditGaps:audit.missingClueLookups, finnishMissing:audit.flags['missing-clue-language:fi'] ?? 0});
}
