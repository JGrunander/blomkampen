const assert = require('node:assert/strict');
const fs = require('node:fs');
const {readReviewedBank, loadTS} = require('./content-tools.cjs');
const {auditBank} = require('./audit-existing-content.cjs');

// Each spelling and form is checked against its own source exercise.
const verbs = [
  ['0366','liikkua nopeasti jalan','SPRANG','RAN','ТРЧАО'],
  ['0367','ottaa ruokaa suuhun ja niellä se','ÄTER','EATING','ЈЕДЕ'],
  ['0368','olla unessa','SOVER',null,'СПАВАО'],
  ['0369','ponnistaa irti maasta','HOPPADE','JUMPED','СКОЧИО'],
  ['0370','osallistua leikkiin','LEKER','PLAYING','ИГРАЈУ'],
  ['0371','tehdä musiikkia omalla äänellä','SJÖNG','SANG','ПЕВАЛА'],
  ['0372','tulkita kirjoitettua tekstiä','LÄSTE','READ','ЧИТАО'],
  ['0373','niellä nestettä','DRICKER','DRINKING','ПИЈЕ'],
  ['0374','tehdä kuva viivoilla, esimerkiksi lyijykynällä','RITADE','DREW','ЦРТАО'],
  ['0375','liikkua vedessä oman kehon voimin','SIMMAR','SWIMMING','ПЛИВА'],
  ['0376','merkitä kirjaimia tai sanoja esimerkiksi kynällä','SKREV','WROTE','ПИСАО'],
  ['0377','liikkua nopeasti jalan','SPRINGER','RUNNING','ТРЧИ'],
  ['0378','lähettää esine kädellä ilmaan','KASTADE','THREW','БАЦИО'],
  ['0379','koota osista kokonainen rakennelma','BYGGDE','BUILT','ГРАДИО'],
  ['0380','pohtia asiaa mielessään','TÄNKTE','THOUGHT','МИСЛИО'],
  ['0381','nousta ylöspäin käsien ja jalkojen avulla','KLÄTTRAR','CLIMBING','ПЕЊЕ'],
  ['0382','liikkua musiikin tahdissa','DANSADE','DANCED','ПЛЕСАЛА'],
  ['0383','nähdä nukkuessaan mielikuvia ja tapahtumia','DRÖMDE','DREAMT','САЊАО'],
  ['0384','tehdä kuva maaleilla','MÅLADE','PAINTED','СЛИКАО'],
  ['0385','liikkua ilmassa siipien avulla','FLYGER','FLYING','ЛЕТИ'],
];
const present = new Set(['0367','0368','0370','0373','0375','0377','0381','0385']);
const forms = {
  sv: suffix => present.has(suffix)
    ? ['Ruotsin preesens.', 'Tapahtuma on käynnissä nyt.']
    : ['Ruotsin preteriti.', 'Tapahtuma sijoittuu menneeseen aikaan.'],
  en: suffix => present.has(suffix)
    ? ['Englannin -ing-muoto.', 'Be-apuverbi on jo lauseessa. Kuvaa käynnissä olevaa tekemistä.']
    : ['Englannin yksinkertainen mennyt aika.', 'Tapahtuma sijoittuu menneeseen aikaan.'],
  sr: suffix => {
    if (suffix === '0370') return ['Serbian preesens, monikon kolmas persoona.', 'Tekijöitä on useita, ja toiminta on käynnissä nyt.'];
    if (['0367','0373','0375','0377','0381','0385'].includes(suffix)) {
      return ['Serbian preesens, yksikön kolmas persoona.', 'Tekijöitä on yksi, ja toiminta on käynnissä nyt.'];
    }
    if (['0371','0382'].includes(suffix)) {
      return ['Serbian aktiivinen verbipartisiippi, feminiinin yksikkö.', 'Lauseessa on jo perfektiin kuuluva apuverbi. Sovita muoto naispuoliseen tekijään.'];
    }
    return ['Serbian aktiivinen verbipartisiippi, maskuliinin yksikkö.', 'Lauseessa on jo perfektiin kuuluva apuverbi. Sovita muoto miespuoliseen tekijään.'];
  },
};

const reviewPath = 'src/content/reviews/finnish-continuation-04-2026-11-06.json';
const applying = process.argv[2] === 'apply';
const bank = applying ? readReviewedBank() : JSON.parse(fs.readFileSync('src/content/published.json'));
const review = JSON.parse(fs.readFileSync(reviewPath));
const {exerciseHint} = loadTS('src/content/exercises.ts');
let lookups = 0;
for (const [suffix, meaning, swedish, english, serbian] of verbs) {
  for (const [language, spelling] of Object.entries({sv:swedish, en:english, sr:serbian})) {
    if (!spelling) continue;
    const id = 'legacy.' + language + '.' + suffix;
    const entry = bank.entries.find(e => e.entryId === id);
    assert.equal(entry.acceptedAnswers[0], spelling, id);
    assert.ok(entry.categoryIds.includes('legacy-54656d707573'), id);
    const sentence = entry.vagueHint.match(/«([^»]+)»/u)?.[1];
    assert.ok(sentence?.includes('___'), id);
    const [form, indirect] = forms[language](suffix);
    const pronunciation = language === 'en' && suffix === '0372' ? ' Äännetään /rɛd/.' : '';
    const hint = form + ' Merkitys: ' + meaning + '.' + pronunciation;
    const vagueHint = indirect + '\n' + sentence;
    if (applying) {
      assert.equal(exerciseHint(bank, entry, 'fi'), null, id);
      const previous = review.patches[id];
      assert.ok(!previous, id);
      review.patches[id] = {expectedAnswer:spelling, changes:{
        hintTranslations:{...entry.hintTranslations, fi:{hint,vagueHint}},
      }};
    } else {
      const pair = exerciseHint(bank, entry, 'fi');
      assert.equal(pair?.hint, hint, id);
      assert.equal(pair?.vagueHint, vagueHint, id);
    }
    lookups++;
  }
}
assert.equal(lookups, 59);
if (applying) {
  fs.writeFileSync(reviewPath, JSON.stringify(review) + '\n');
} else {
  const audit = auditBank(bank).summary;
  console.log({lookups, entries:audit.entries, vocabulary:audit.vocabularyEntries,
    missing:audit.missingClueLookups, finnishMissing:audit.flags['missing-clue-language:fi']});
}
