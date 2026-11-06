const assert = require('node:assert/strict');
const fs = require('node:fs');
const {readReviewedBank, loadTS} = require('./content-tools.cjs');
const {auditBank} = require('./audit-existing-content.cjs');

const rows = [
  ['country.SE','RUOTSI','easy','Tämän Pohjoismaan pääkaupunki on Tukholma.','Suomen länsinaapurin lipussa on keltainen risti sinisellä pohjalla.'],
  ['country.NO','NORJA','easy','Pohjoismaa, jonka pääkaupunki on Oslo.','Tämän maan Atlantin rannikolle työntyy syviä vuonoja.'],
  ['country.DK','TANSKA','easy','Pohjoismaa, jonka pääkaupunki on Kööpenhamina.','Punaista lippua halkoo valkoinen risti, ja maa ulottuu Jyllannista monille saarille.'],
  ['country.FI','SUOMI','easy','Pohjoismaa, jonka pääkaupunki on Helsinki.','Tuhansien järvien maan lipussa on sininen risti valkoisella pohjalla.'],
  ['country.IS','ISLANTI','medium','Pohjois-Atlantin saarivaltio, jonka pääkaupunki on Reykjavík.','Samalla saarella on sekä jäätiköitä että tulivuoria.'],
  ['capital.SE','TUKHOLMA','medium','Ruotsin pääkaupunki.','Tämän saarille levittäytyvän kaupungin vanhassakaupungissa on kuninkaanlinna.'],
  ['capital.NO','OSLO','easy','Norjan pääkaupunki.','Vuonon perällä olevan kaupungin oopperatalon katolle voi kävellä.'],
  ['capital.DK','KÖÖPENHAMINA','hard','Tanskan pääkaupunki.','Sataman rannalla istuu Pieni merenneito, ja keskustassa on Tivoli.'],
  ['capital.FI','HELSINKI','easy','Suomen pääkaupunki.','Kauppatorilta pääsee lautalla Suomenlinnaan.'],
  ['capital.IS','REYKJAVÍK','hard','Islannin pääkaupunki.','Tämän pohjoisen kaupungin maamerkki on korkea Hallgrímskirkjan torni.'],
  ['country.FR','RANSKA','easy','Euroopan maa, jonka pääkaupunki on Pariisi.','Maassa virtaa Loire, ja sen kaakkoisrajalla kohoavat Alpit.'],
  ['country.ES','ESPANJA','medium','Iberian niemimaan maa, jonka pääkaupunki on Madrid.','Maan pohjoisrajalla kohoavat Pyreneet, ja siihen kuuluvat Kanariansaaret.'],
  ['country.IT','ITALIA','easy','Etelä-Euroopan maa, jonka pääkaupunki on Rooma.','Saappaan muotoisen niemimaan kärjen lähellä on Sisilia.'],
  ['country.DE','SAKSA','easy','Keski-Euroopan maa, jonka pääkaupunki on Berliini.','Tässä maassa Rein virtaa Kölnin ohi kohti Alankomaita.'],
  ['GB-ENG','ENGLANTI','medium','Yhdistyneen kuningaskunnan osa, jossa Lontoo sijaitsee.','Sen pohjoisnaapuri on Skotlanti ja länsinaapuri Wales.'],
  ['country.CN','KIINA','easy','Itä-Aasian maa, jonka pääkaupunki on Peking.','Keltainenjoki virtaa maassa, jonka pohjoisosassa kulkee kuuluisa pitkä muuri.'],
  ['country.JP','JAPANI','easy','Itä-Aasian saarivaltio, jonka pääkaupunki on Tokio.','Maan lipussa on punainen ympyrä, ja sen suurimmalla saarella kohoaa Fuji.'],
  ['country.IN','INTIA','easy','Etelä-Aasian maa, jonka pääkaupunki on New Delhi.','Ganges virtaa maan pohjoisosassa, ja Agrassa sijaitsee Taj Mahal.'],
  ['country.TH','THAIMAA','medium','Kaakkois-Aasian maa, jonka pääkaupunki on Bangkok.','Tämä maa tunnettiin aiemmin nimellä Siam.'],
  ['country.TR','TURKKI','easy','Maa, jonka pääkaupunki on Ankara ja jonka alue ulottuu Aasiaan ja Eurooppaan.','Sen suurin kaupunki levittäytyy Bosporinsalmen molemmille rannoille.'],
  ['country.EG','EGYPTI','medium','Koillis-Afrikan maa, jonka pääkaupunki on Kairo.','Niili virtaa tässä maassa Gizan pyramidien läheltä Välimereen.'],
  ['country.KE','KENIA','easy','Itä-Afrikan maa, jonka pääkaupunki on Nairobi.','Päiväntasaaja kulkee maan halki, ja sen kaakkoisrannikko on Intian valtamerellä.'],
  ['country.ZA','ETELÄ-AFRIKKA','hard','Afrikan eteläkärjen valtio, jonka hallinnollinen pääkaupunki on Pretoria.','Tässä maassa Pöytävuori kohoaa Kapkaupungin ylle.'],
  ['country.MA','MAROKKO','medium','Luoteis-Afrikan maa, jonka pääkaupunki on Rabat.','Tämän maan pohjoisrannikolta näkyy Espanja Gibraltarin salmen toisella puolella.'],
  ['country.US','YHDYSVALLAT','hard','Pohjois-Amerikan liittovaltio, jonka pääkaupunki on Washington, D.C.','Sen lipun viisikymmentä tähteä kuvaavat osavaltioita.'],
  ['country.CA','KANADA','easy','Pohjois-Amerikan maa, jonka pääkaupunki on Ottawa.','Punavalkoisen lipun keskellä näkyy vaahteranlehti.'],
  ['country.MX','MEKSIKO','medium','Pohjois-Amerikan maa, jonka etelänaapureita ovat Guatemala ja Belize.','Lipun keskellä kotka pitää käärmettä kaktuksen päällä.'],
  ['country.CU','KUUBA','easy','Karibian saarivaltio, jonka pääkaupunki on Havanna.','Pitkulaisen saaren länsikärki osoittaa kohti Jukatanin niemimaata.'],
  ['country.BR','BRASILIA','medium','Etelä-Amerikan suurin valtio. Sen virallinen kieli on portugali.','Amazonjoki laskee Atlanttiin tässä maassa, ja Rio de Janeiron yllä kohoaa tunnettu patsas.'],
  ['country.AR','ARGENTIINA','hard','Etelä-Amerikan maa, jonka pääkaupunki on Buenos Aires.','Andien itäpuolella levittäytyvät pampat, ja tangolla on maassa vahva perinne.'],
  ['country.CL','CHILE','medium','Etelä-Amerikan maa, jonka pääkaupunki on Santiago.','Pitkä ja kapea valtio ulottuu Atacaman aavikolta kohti Etelä-Amerikan eteläkärkeä.'],
  ['country.PE','PERU','easy','Etelä-Amerikan maa, jonka pääkaupunki on Lima.','Machu Picchun rauniot sijaitsevat tämän maan Andeilla.'],
  ['country.AU','AUSTRALIA','medium','Oseanian valtio, jonka pääkaupunki on Canberra.','Sen koillisrannikolla on Iso valliriutta, ja sisämaassa kohoaa Uluru.'],
  ['country.NZ','UUSI-SEELANTI','hard','Tyynenmeren saarivaltio, jonka pääkaupunki on Wellington.','Kaksi pääsaarta erottaa Cookinsalmi, ja kiivilintu on maan tunnettu tunnus.'],
];

const applying = process.argv[2] === 'apply';
const reviewPath = 'src/content/reviews/finnish-continuation-04-2026-11-06.json';
const levelPath = 'src/content/word-levels-finnish-continuation.json';
const bank = applying ? readReviewedBank() : JSON.parse(fs.readFileSync('src/content/published.json'));
const review = JSON.parse(fs.readFileSync(reviewPath));
const levels = JSON.parse(fs.readFileSync(levelPath));
const {exerciseHint, equivalentEntry} = loadTS('src/content/exercises.ts');
const {geographyEntityForEntry} = loadTS('src/content/geographyLinks.ts');
const languages = Object.keys(bank.languageVariants);
let lookups = 0;

for (const [place, answer, level, hint, vagueHint] of rows) {
  const conceptId = place === 'GB-ENG' ? 'legacy.sv.0406' : 'geo.' + place;
  const entryId = conceptId + '.fi';
  const peers = bank.entries.filter(e => e.conceptId === conceptId && e.language !== 'fi' && e.reviewStatus === 'published');
  assert.equal(peers.length, 9, conceptId);
  const canonical = peers.find(e => e.language === 'sv');
  const geoEntityId = place === 'GB-ENG' ? 'country:GB-ENG' : place.replace('.', ':');
  assert.ok(peers.every(peer => geographyEntityForEntry(peer) === geoEntityId), conceptId);
  assert.notEqual(hint, vagueHint);
  if (applying) {
    assert.ok(!bank.entries.some(e => e.language === 'fi' && (e.conceptId === conceptId || e.acceptedAnswers.includes(answer))), entryId);
    for (const c of answer) assert.ok(c === '-' || c === ' ' || bank.languageVariants.fi.alphabet.includes(c), answer);
    review.entries.push({
      entryId, conceptId, language: 'fi', categoryIds: canonical.categoryIds, geoEntityId,
      displayWord: answer, acceptedAnswers: [answer], hint, vagueHint,
      difficulty: level === 'easy' ? 'easy' : 'hard', exerciseType: 'vocabulary',
      reviewStatus: 'published', inputAlphabetId: 'fi', partOfSpeech: 'proper-noun',
      partOfSpeechReviewed: true, learningGoals: [],
    });
    levels.fi[entryId] = {word: answer, level};
    continue;
  }
  const target = bank.entries.find(e => e.entryId === entryId);
  assert.equal(geographyEntityForEntry(target), geoEntityId, entryId);
  assert.deepEqual(target.categoryIds, canonical.categoryIds);
  assert.equal(levels.fi[entryId].level, level);
  for (const language of languages) {
    const pair = exerciseHint(bank, target, language);
    assert.ok(pair?.hint && pair.vagueHint && pair.hint !== pair.vagueHint, entryId + ' ' + language);
    lookups++;
  }
  for (const peer of peers) {
    assert.equal(equivalentEntry(bank, peer, 'fi')?.entryId, entryId);
    const pair = exerciseHint(bank, peer, 'fi');
    assert.equal(pair?.hint, hint, peer.entryId);
    assert.equal(pair?.vagueHint, vagueHint, peer.entryId);
    lookups++;
  }
}

const bookshelf = bank.entries.find(e => e.entryId === 'subject.home.bookshelf.fi');
for (const peer of bank.entries.filter(e => e.conceptId === 'shared.extra.bookshelf')) {
  if (applying) {
    assert.ok(!review.patches[peer.entryId], peer.entryId);
    const changes = peer.exerciseType === 'vocabulary'
      ? {translationEntryIds: {...peer.translationEntryIds, fi: bookshelf.entryId}}
      : {hintTranslations: {...peer.hintTranslations, fi: {hint: bookshelf.hint, vagueHint: bookshelf.vagueHint}}};
    review.patches[peer.entryId] = {expectedAnswer: peer.acceptedAnswers[0], changes};
  } else {
    if (peer.exerciseType === 'vocabulary') assert.equal(equivalentEntry(bank, peer, 'fi')?.entryId, bookshelf.entryId);
    const pair = exerciseHint(bank, peer, 'fi');
    assert.equal(pair?.hint, bookshelf.hint, peer.entryId);
    assert.equal(pair?.vagueHint, bookshelf.vagueHint, peer.entryId);
    lookups++;
  }
}
if (applying) {
  review.categoryLabels['legacy-536b616e64696e617669656e'] = {fi: '🌍 Pohjoismaat'};
  fs.writeFileSync(reviewPath, JSON.stringify(review) + '\n');
  fs.writeFileSync(levelPath, JSON.stringify(levels, null, 2) + '\n');
} else {
  const audit = auditBank(bank).summary;
  console.log({geography: rows.length, lookups, entries: audit.entries, vocabulary: audit.vocabularyEntries,
    missing: audit.missingClueLookups, finnishMissing: audit.flags['missing-clue-language:fi']});
}
