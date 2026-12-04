const assert = require('node:assert/strict');
const fs = require('node:fs');
const {readReviewedBank, loadTS} = require('./content-tools.cjs');
const {auditBank} = require('./audit-existing-content.cjs');

const frozen = [
  ['0436','ELSA','easy','Annan isosisko, joka osaa luoda jäätä ja lunta.','Hänen kosketuksestaan lattia voi muuttua liukkaaksi hetkessä.'],
  ['0437','ANNA','easy','Elsan rohkea pikkusisko.','Hän lähtee pakkaseen etsimään sisartaan, vaikka tie vuorille on vaarallinen.'],
  ['0438','OLAF','easy','Iloinen, haleja rakastava lumiukko Frozen-elokuvassa.','Tämä talvinen kaveri haaveilee kesästä ja lämpimästä auringosta.'],
  ['0439','SVEN','easy','Kristoffin poro ja uskollinen ystävä.','Rekeä vetävä kaveri ilahtuu porkkanasta.'],
  ['0440','KRISTOFF','medium','Jäätä myyvä mies, joka auttaa Annaa etsimään tämän sisarta.','Hän tuntee vuoristoreitit ja kulkee tavallisesti poron vetämällä reellä.'],
  ['0441','HANS','easy','Prinssi, joka teeskentelee rakastavansa Annaa saadakseen valtaa.','Ystävällinen hymy kätkee suunnitelman päästä valtaistuimelle.'],
  ['0442','ARENDELLE','hard','Valtakunta, jossa Elsa ja Anna asuvat.','Rantakaupungin linnassa vietetään kruunajaisia, ja pian koko maa peittyy lumeen.'],
  ['0443','LUMIUKKO','medium','Ihmisen näköinen hahmo, joka tehdään lumesta.','Porkkana voi talvipihalla päätyä nenäksi.'],
  ['0444','KIVIPEIKKO','medium','Frozen-elokuvan taikaolento, joka voi näyttää tavalliselta kiveltä.','Kristoffin kasvattajiin kuuluu olentoja, jotka vierivät paikalle pyöreinä lohkareina.'],
  ['0445','MARSHMALLOW','hard','Elsan luoma jättimäinen olento, joka vartioi jääpalatsia.','Pieni lumiukko pitää tästä valkeasta jättiläisestä, mutta tunkeilijat saavat lähtöpassit.'],
];

const nursery = {
  '0446': ['Lampaan poikanen.','Pieni tulokas määkii laitumella emonsa vierellä.'],
  '0447': ['Lampaan pehmeä karva, josta voi kehrätä lankaa.','Keritsemisen jälkeen tästä voi lopulta tulla lämmin villapaita.'],
  '0448': ['Taivaankappale, joka säteilee omaa valoaan.','Kirkkaana yönä taivaalla tuikkii monta tällaista valopistettä.'],
  '0449': ['Kahdeksanjalkainen eläin, joka tuottaa seittiä.','Kärpänen voi jäädä kiinni sen kutomaan verkkoon.'],
  '0450': ['Suuri ajoneuvo, joka kuljettaa monta matkustajaa kerralla.','Pysäkillä odotetaan kyytiä, joka kulkee samaa reittiä joka päivä.'],
  '0451': ['Tuuheahäntäinen jyrsijä, joka kiipeilee puissa.','Tämä eläin hyppii oksalta toiselle ja kätkee siemeniä talveksi.'],
  '0452': ['Auringosta maahan tuleva kirkas valo.','Pilvien väistyessä pihalle ilmestyy varjoja ja lämmin valoläikkä.'],
  '0453': ['Peikkolasten äiti ruotsalaisessa kehtolaulussa.','Tämä satuhahmo laulaa pienokaisilleen ennen nukkumaanmenoa.'],
  '0454': ['Koiran sukuinen villieläin, jolla on usein punertava turkki ja tuuhea häntä.','Teräväkuonoinen eläin hiipii pellolla ja kuuntelee hiiren liikkeitä.'],
  '0455': ['Joulun satuhahmo, joka tuo lahjoja ja käyttää usein punaista lakkia.','Lapset voivat kuulla ovelta koputuksen, kun hän saapuu säkki olallaan.'],
  '0456': ['Suuri metsän petoeläin, joka nukkuu talviunta.','Keväällä tämä suuritassuinen eläin kömpii ulos talvipesästään.'],
  '0457': ['Ammattilainen, joka valmistaa makeita leivonnaisia ja koristelee kakkuja.','Vitriiniin ilmestyy tältä tekijältä pieniä leivoksia ja kuorrutettuja kakkuja.'],
  '0458': ['Luonnollinen taivaankappale, joka kiertää planeettaa.','Maasta katsottuna se näyttää joskus sirpiltä ja joskus täydeltä kiekolta.'],
  '0459': ['Mies tai poika suhteessa saman perheen toiseen lapseen.','Tämä poika kasvaa samassa perheessä kanssasi ja voi olla sinua vanhempi tai nuorempi.'],
  '0460': ['Astrid Lindgrenin punatukkainen tyttö, joka asuu Huvikummussa.','Tämä pisamainen tyttö pystyy nostamaan hevosensa ilmaan.'],
};
const monk = ['Luostarissa uskonnollisen yhteisön jäsenenä elävä mies.','Hänen päiväänsä voi kuulua rukousta, hiljaisuutta ja työtä luostarin yhteiseksi hyväksi.'];
const baker = ['Ammattilainen, joka tekee esimerkiksi leipää ja sämpylöitä.','Hän aloittaa työnsä usein varhain, jotta aamulla olisi tarjolla tuoretta leipää.'];
const bakerIds = new Set(['legacy.en.0457','legacy.sr.0457','extension.fr.en.0457']);
const monasteryLanguages = new Set(['zh-Hans','ja','ko']);

const applying = process.argv[2] === 'apply';
const reviewPath = 'src/content/reviews/finnish-continuation-04-2026-11-06.json';
const levelPath = 'src/content/word-levels-finnish-continuation.json';
const bank = applying ? readReviewedBank() : JSON.parse(fs.readFileSync('src/content/published.json'));
const review = JSON.parse(fs.readFileSync(reviewPath));
const levels = JSON.parse(fs.readFileSync(levelPath));
const {exerciseHint, equivalentEntry} = loadTS('src/content/exercises.ts');
const languages = Object.keys(bank.languageVariants);
let frozenLookups = 0;
let nurseryLookups = 0;

function assertClue(entry, language, expected) {
  const pair = exerciseHint(bank, entry, language);
  assert.ok(pair?.hint && pair.vagueHint && pair.hint !== pair.vagueHint, entry.entryId + ' ' + language);
  if (expected) {
    assert.equal(pair.hint, expected[0], entry.entryId);
    assert.equal(pair.vagueHint, expected[1], entry.entryId);
  }
}

for (const [suffix, answer, level, hint, vagueHint] of frozen) {
  const conceptId = 'legacy.sv.' + suffix;
  const entryId = conceptId + '.fi';
  const peers = bank.entries.filter(e => e.conceptId === conceptId && e.language !== 'fi' && e.reviewStatus === 'published');
  assert.equal(peers.length, languages.length - 1, conceptId);
  const categoryIds = peers.find(e => e.language === 'sv').categoryIds;
  assert.ok(categoryIds.includes('legacy-46726f7374'));
  assert.notEqual(hint, vagueHint);
  for (const clue of [hint, vagueHint]) assert.ok(!clue.toLocaleUpperCase('fi').includes(answer), answer);
  if (applying) {
    assert.ok(!bank.entries.some(e => e.language === 'fi' && (e.conceptId === conceptId || e.acceptedAnswers.includes(answer))), entryId);
    review.entries.push({
      entryId, conceptId, language:'fi', categoryIds, displayWord:answer, acceptedAnswers:[answer], hint, vagueHint,
      difficulty:level === 'easy' ? 'easy' : 'hard', exerciseType:'vocabulary', reviewStatus:'published',
      inputAlphabetId:'fi', partOfSpeech:['0443','0444'].includes(suffix) ? 'noun' : 'proper-noun',
      partOfSpeechReviewed:true, learningGoals:[],
    });
    levels.fi[entryId] = {word:answer, level};
  } else {
    const target = bank.entries.find(e => e.entryId === entryId);
    assert.equal(target.acceptedAnswers[0], answer);
    assert.deepEqual(target.categoryIds, categoryIds);
    assert.equal(levels.fi[entryId].level, level);
    for (const language of languages) {
      assertClue(target, language, language === 'fi' ? [hint, vagueHint] : undefined);
      frozenLookups++;
    }
    for (const peer of peers) {
      assert.equal(equivalentEntry(bank, peer, 'fi')?.entryId, entryId);
      assertClue(peer, 'fi', [hint, vagueHint]);
      frozenLookups++;
    }
  }
}

for (const entry of bank.entries.filter(e => e.reviewStatus === 'published' &&
  e.exerciseType !== 'nursery-lyric' && e.categoryIds.includes('legacy-4261726e7669736f72'))) {
  const suffix = /^legacy\.sv\.(\d{4})$/.exec(entry.conceptId)?.[1];
  const expected = bakerIds.has(entry.entryId) ? baker
    : suffix === '0459' && monasteryLanguages.has(entry.language) ? monk
    : nursery[suffix];
  if (!expected) continue;
  if (applying) {
    assert.equal(exerciseHint(bank, entry, 'fi'), null, entry.entryId);
    assert.ok(!review.patches[entry.entryId], entry.entryId);
    const [hint, vagueHint] = expected;
    review.patches[entry.entryId] = {expectedAnswer:entry.acceptedAnswers[0], changes:{
      hintTranslations:{...entry.hintTranslations, fi:{hint, vagueHint}},
    }};
  } else {
    assertClue(entry, 'fi', expected);
  }
  nurseryLookups++;
}
assert.equal(nurseryLookups, 138);

if (applying) {
  review.categoryLabels['legacy-46726f7374'] = {fi:'❄️ Frozen'};
  fs.writeFileSync(reviewPath, JSON.stringify(review) + '\n');
  fs.writeFileSync(levelPath, JSON.stringify(levels, null, 2) + '\n');
} else {
  const audit = auditBank(bank).summary;
  console.log({entries:audit.entries, vocabulary:audit.vocabularyEntries, frozenLookups, nurseryLookups,
    missing:audit.missingClueLookups, finnishMissing:audit.flags['missing-clue-language:fi']});
}
