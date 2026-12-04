const assert = require('node:assert/strict');
const fs = require('node:fs');
const {readReviewedBank, loadTS} = require('./content-tools.cjs');
const {auditBank} = require('./audit-existing-content.cjs');

// German answer, reviewed Finnish equivalent. In particular SCHLOSS is a
// door lock, NAGEL a hardware nail, and KYNSI refers to an animal's claw.
const nouns = [
  ['01','HUT','HATTU'], ['02','SEIL','KÖYSI'], ['03','SEIFE','SAIPPUA'],
  ['04','VASE','MALJAKKO'], ['05','SCHÜSSEL','KULHO'], ['06','KAMM','KAMPA'],
  ['07','NADEL','NEULA'], ['08','FADEN','LANKA'], ['09','SCHERE','SAKSET'],
  ['10','KISTE','LAATIKKO'], ['11','SCHLOSS','LUKKO'], ['12','TASSE','KUPPI'],
  ['13','KORB','KORI'], ['14','KANNE','KANNU'], ['16','HÜTTE','MAJA'],
  ['17','AXT','KIRVES'], ['18','NAGEL','NAULA'], ['19','LENKRAD','RATTI'],
  ['21','SCHWANZ','HÄNTÄ'], ['22','SCHNABEL','NOKKA'], ['23','KRALLE','KYNSI'],
  ['24','KALB','VASIKKA'], ['25','NEST','PESÄ'], ['26','SAMEN','SIEMEN'],
  ['27','WURZEL','JUURI'], ['28','STAMM','RUNKO'], ['29','AST','OKSA'],
  ['30','PANDA','PANDA'], ['31','FLIEGE','KÄRPÄNEN'], ['32','RATTE','ROTTA'],
  ['33','ELSTER','HARAKKA'], ['34','ROBOTER','ROBOTTI'], ['35','RAKETE','RAKETTI'],
  ['36','PIRAT','MERIROSVO'], ['37','KÖNIG','KUNINGAS'], ['39','RAHMEN','KEHYS'],
];
const adjectives = [
  ['big','GROẞ','SUURI'], ['small','KLEIN','PIENI'], ['long','LANG','PITKÄ'],
  ['short','KURZ','LYHYT'], ['wide','BREIT','LEVEÄ'], ['narrow','SCHMAL','KAPEA'],
  ['thick','DICK','PAKSU'], ['thin','DÜNN','OHUT'], ['heavy','SCHWER','PAINAVA'],
  ['light','LEICHT','KEVYT'], ['high','HOCH','KORKEA'], ['low','NIEDRIG','MATALA'],
  ['fast','SCHNELL','NOPEA'], ['slow','LANGSAM','HIDAS'], ['warm','WARM','LÄMMIN'],
  ['cold','KALT','KYLMÄ'], ['new','NEU','UUSI'], ['old','ALT','VANHA'],
  ['young','JUNG','NUORI'], ['clean','SAUBER','PUHDAS'], ['dirty','SCHMUTZIG','LIKAINEN'],
  ['wet','NASS','MÄRKÄ'], ['dry','TROCKEN','KUIVA'], ['soft','WEICH','PEHMEÄ'],
  ['hard','HART','KOVA'],
];
const verbs = [
  ['walk','GEHEN','KÄVELLÄ'], ['crawl','KRABBELN','KONTATA'], ['talk','REDEN','PUHUA'],
  ['cry','WEINEN','ITKEÄ'], ['listen','ZUHÖREN','KUUNNELLA'], ['look','SCHAUEN','KATSOA'],
  ['study','LERNEN','OPISKELLA'], ['ask','FRAGEN','KYSYÄ'], ['give','GEBEN','ANTAA'],
  ['take','NEHMEN','OTTAA'], ['carry','TRAGEN','KANTAA'], ['hold','HALTEN','PIDELLÄ'],
  ['wash','WASCHEN','PESTÄ'], ['sit','SITZEN','ISTUA'], ['stand','STEHEN','SEISTÄ'],
];
const prefix = 'beginner.de.20261104.';
const rows = [
  ...nouns.map(([id, ...pair]) => [prefix + 'noun.' + id, ...pair]),
  ...adjectives.map(([id, ...pair]) => [prefix + 'basic.adjective.' + id, ...pair]),
  ...verbs.map(([id, ...pair]) => [prefix + 'basic.verb.' + id, ...pair]),
  ['shared.next.ham.de','SCHINKEN','KINKKU'],
];
const applying = process.argv[2] === 'apply';
const reviewPath = 'src/content/reviews/finnish-continuation-04-2026-11-06.json';
const published = JSON.parse(fs.readFileSync('src/content/published.json'));
const bank = applying ? readReviewedBank() : published;
const review = JSON.parse(fs.readFileSync(reviewPath));
const {exerciseHint, equivalentEntry} = loadTS('src/content/exercises.ts');
const languages = Object.keys(bank.languageVariants);
let sourceClues = 0;
let targetClues = 0;
assert.equal(rows.length, 77);
for (const [id, german, finnish] of rows) {
  const source = bank.entries.find(e => e.entryId === id);
  assert.equal(source.acceptedAnswers[0], german, id);
  assert.equal(source.exerciseType, 'vocabulary', id);
  const candidates = bank.entries.filter(e => e.language === 'fi' && e.exerciseType === 'vocabulary' &&
    e.reviewStatus === 'published' && e.acceptedAnswers.includes(finnish));
  if (applying) {
    assert.equal(equivalentEntry(bank, source, 'fi'), null, id);
    const previous = review.patches[id];
    if (previous) assert.equal(previous.expectedAnswer, german);
    assert.equal(candidates.length, 1, finnish);
    const targetId = candidates[0].entryId;
    review.patches[id] = {expectedAnswer:german, changes:{
      ...previous?.changes, translationEntryIds:{...source.translationEntryIds, fi:targetId},
    }};
  } else {
    assert.equal(candidates.length, 1, finnish);
    const target = equivalentEntry(bank, source, 'fi');
    assert.equal(target?.entryId, candidates[0].entryId, id);
    const clue = exerciseHint(bank, source, 'fi');
    assert.ok(clue?.hint && clue.vagueHint && clue.hint !== clue.vagueHint, id);
    sourceClues++;
    for (const lang of languages) {
      const pair = exerciseHint(bank, target, lang);
      assert.ok(pair?.hint && pair.vagueHint && pair.hint !== pair.vagueHint, target.entryId + ' ' + lang);
      targetClues++;
    }
  }
}
if (applying) {
  fs.writeFileSync(reviewPath, JSON.stringify(review) + '\n');
} else {
  const remaining = bank.entries.filter(e => e.language === 'de' && e.exerciseType === 'vocabulary' &&
    !e.entryId.startsWith('exam.') && !equivalentEntry(bank,e,'fi'));
  assert.equal(remaining.filter(e => e.entryId.startsWith(prefix)).length, 0);
  const audit = auditBank(bank).summary;
  console.log({linked:rows.length, sourceClues, targetClues, published:audit.entries, vocabulary:audit.vocabularyEntries,
    remainingGermanVocabulary:remaining.length, finnishMissing:audit.flags['missing-clue-language:fi'] ?? 0});
}
