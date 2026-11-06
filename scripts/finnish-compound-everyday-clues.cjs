const assert = require('node:assert/strict');
const fs = require('node:fs');
const {readReviewedBank, loadTS} = require('./content-tools.cjs');
const {auditBank} = require('./audit-existing-content.cjs');
const expressions = require('../content/source/finnish-expression-sync-01.json');

const groups = [
  ['sv.0586 en.0588 sr.0587','Ohut taikinaruoka, joka paistetaan pannulla.','Ranneliikkeellä sen voi kääntää ilmassa.'],
  ['sv.0587 en.0589 sr.0588','Punainen marja, jonka pinnalla on pieniä siemenen näköisiä pisteitä.','Tämä kesäherkku sopii kermavaahdon ja täytekakun kanssa.'],
  ['sv.0588 en.0614 sr.0612','Joukkuepeli, jossa palloa potkitaan vastustajan maaliin.','Maalivahti voi torjua laukauksen käsillään omalla rangaistusalueellaan.'],
  ['sv.0589','Suoraan auringosta tuleva valo.','Pilven väistyessä pihalle ilmestyy teräviä varjoja.'],
  ['sv.0590','Lapsille tarkoitettu alue, jossa on leikkivälineitä.','Täällä voi keinua ja laskea liukumäkeä.'],
  ['sv.0591','Nuorille lukijoille kirjoitettu tarina- tai tietokirja.','Aikuinen voi lukea tämän ääneen iltasaduksi.'],
  ['sv.0592','Pieni tummansininen metsämarja.','Poimijan sormet voivat värjäytyä violetiksi.'],
  ['sv.0593','Suuri allas, johon voi istua tai asettua makaamaan peseytyessä.','Täytä se vedellä ja anna kumiankan kellua.'],
  ['sv.0594','Leipäviipale tai viipaleita, joiden päällä tai välissä on täytettä.','Sen voi pakata retkievääksi juuston ja kurkun kanssa.'],
  ['en.0591 sr.0590','Ruoka, jossa leivän välissä on esimerkiksi juustoa tai kinkkua.','Evästä syödessä täyte pysyy kahden viipaleen välissä.'],
  ['sv.0595','Pyörillä kulkeva väline, jossa aikuinen työntää pientä lasta.','Pienokainen voi nukkua sen kyydissä kävelyretkellä.'],
  ['sv.0596','Hoitopaikka, jossa tutkitaan ja hoidetaan sairaita ja loukkaantuneita.','Ambulanssi voi viedä potilaan sen päivystykseen.'],
  ['sv.0597','Pieni harjaksellinen väline hampaiden puhdistamiseen.','Sen päälle puristetaan tahnaa ennen iltapesua.'],
  ['sv.0598 en.0604 sr.0602','Moottorilla kulkeva ilma-alus, jolla on kiinteät siivet.','Matkustajat kiinnittävät turvavyön ennen nousua kiitotieltä.'],
  ['sv.0599','Laukku, jossa oppilas kantaa koulutarvikkeita.','Sisällä voi olla vihko, penaali ja päivän oppikirjat.'],
  ['sv.0600','Kehyksissä olevat linssit, joita pidetään silmien edessä.','Nenän varassa lepäävät linssit voivat auttaa näkemään taululle.'],
  ['sv.0601 en.0592 sr.0592','Pienet pyöreät jauhelihasta tehdyt ruoat.','Taikinaa muistuttava seos pyöritellään käsissä ennen paistamista.'],
  ['sv.0602','Uuniruoka, jossa on viipaloitua perunaa ja usein kermaa.','Tarjoiluastian pinnalle voi muodostua kullanruskea kuori.'],
  ['sv.0603','Huone, jossa pestään ja usein myös kuivataan vaatteita.','Taloyhtiössä tähän tilaan voi varata vuoron.'],
  ['sv.0604','Paloitelluista hedelmistä sekoitettu ruoka.','Omenan ja päärynän palat voivat päätyä samaan jälkiruokakulhoon.'],
  ['sv.0605','Lusikalla syötävä lämmin ruoka, jonka pääraaka-aine on tomaatti.','Punaisen annoksen päälle voi ripotella basilikaa.'],
  ['sv.0606','Ovi tai portti tilaan, jossa autoa säilytetään katon alla.','Se voi nousta kaukosäätimellä ennen kuin auto ajetaan sisään.'],
  ['sv.0607','Pieni, usein korvallinen astia kahvin juomiseen.','Se voi levätä aluslautasella aamupalapöydässä.'],
  ['sv.0608','Kaakaolla tai suklaalla maustettu kakku.','Tummasta leivonnaisesta leikataan juhlapöydässä viipaleita.'],
  ['sv.0609','Ammattilainen, joka kasvattaa ja hoitaa puutarhan kasveja.','Hän saattaa istuttaa taimia ja leikata pensasaitaa työpäivän aikana.'],
  ['sv.0610 en.0608 sr.0606','Pienillä pyörillä varustettu lauta, jolla ajetaan seisten.','Toisella jalalla potkaistaan maasta vauhtia.'],
  ['sv.0611','Keino vähentää auringon säteilyn osumista iholle.','Rannalla siihen voivat auttaa varjo, vaate tai iholle levitettävä voide.'],
  ['sv.0612','Lelu, joka suihkuttaa vettä liipaisimesta painettaessa.','Hellepäivän leikissä sillä voi kastella kaverin paidan.'],
  ['sv.0613','Pyöreä jauhelihapihvi, jota tarjotaan usein halkaistun sämpylän välissä.','Sen kanssa tarjotaan usein ranskalaisia ja ketsuppia.'],
  ['sv.0614','Kone, joka puhdistaa lautaset, lasit ja ruokailuvälineet.','Likaiset astiat laitetaan koreihin ennen pesuohjelman käynnistämistä.'],
  ['sv.0615','Kalenteri, josta seurataan joulun lähestymistä.','Joulukuussa avataan yleensä yksi numeroitu luukku päivässä.'],
  ['en.0163 sr.0163','Pieni luonnollinen vesiuoma, jossa vesi virtaa.','Sen yli voi joskus päästä astumalla kiveltä toiselle.'],
  ['en.0333 shared.extra.ham.sv shared.extra.ham.sr','Sian takajalasta valmistettu liharuoka.','Siitä leikataan ohuita viipaleita esimerkiksi voileivän päälle.'],
  ['en.0593 sr.0591','Suuri hedelmä, jolla on vihreä kuori ja mehukas, yleensä punainen sisus.','Viipaleissa voi näkyä mustia siemeniä, ja mehu valuu helposti sormille.'],
  ['en.0599 sr.0597','Paikka, jossa vesi putoaa alas jyrkänteeltä.','Putoavan veden kohinan voi kuulla jo ennen kuin se näkyy.'],
  ['en.0605 sr.0603','Kahdella olkahihnalla selässä kannettava laukku.','Retkelle lähtiessä sen sisään voi pakata eväät ja juomapullon.'],
  ['en.0616','Jäädytetty makea jälkiruoka, jota tarjotaan usein vohvelissa.','Hellepäivänä pallo voi sulaa ja valua kädelle.'],
  ['en.0617','Kypsä nakki pitkän, halkaistun sämpylän välissä.','Sinappia voi pursottaa leivän pituudelta.'],
  ['en.0618','Kodin huone, jossa voi istua, rentoutua ja viettää aikaa yhdessä.','Sohvalta katsotaan televisiota tai jutellaan vieraiden kanssa.'],
  ['en.0619','Merkitty paikka, jossa odotetaan linja-autoon nousemista.','Aikataulusta näkee, milloin seuraava kyyti saapuu.'],
  ['en.0620','Kuun vaihe, jossa Maahan päin oleva puoli näyttää kokonaan valaistulta.','Yötaivaalla näkyy kirkas pyöreä kiekko ilman tummaa reunaa.'],
  ['en.0621','Paikka, jossa voi lähettää kirjeitä ja paketteja sekä ostaa postimerkkejä.','Tiskillä lähetys voidaan punnita ennen kuin se lähtee matkaan.'],
  ['en.0622','Koulu, joka tarjoaa toisen asteen opetusta tavallisesti teini-ikäisille.','Oppilaat valmistautuvat siellä usein jatko-opintoihin tai työelämään.'],
  ['en.0625','Paahdetuista ja jauhetuista maapähkinöistä tehty levite.','Sitä voi levittää leivälle hillon seuraksi.'],
  ['en.0627','Kaulukseton, lyhythihainen paita.','Kun vaatteen levittää pöydälle, sen ääriviivat muistuttavat kirjainta.'],
  ['en.0636','Tahna, jota käytetään harjan kanssa hampaiden puhdistamiseen.','Tuubista puristetaan pieni nokare aamu- ja iltapesulla.'],
  ['en.0637','Värikaari, joka syntyy auringonvalon kulkiessa vesipisaroissa.','Kuuron jälkeen taivaalle voi ilmestyä monta väriä vierekkäin.'],
  ['en.0638','Tyhjistä tai viivoitetuista sivuista koottu kirja muistiinpanoja varten.','Opiskelija voi kirjoittaa siihen tunnin tärkeimmät asiat.'],
  ['en.0639','Kodin huone, jota käytetään ensisijaisesti nukkumiseen.','Siellä peitto ja tyyny odottavat päivän päätteeksi.'],
  ['en.0640','Laatikko, johon kirjeitä jätetään jaettaviksi tai lähetettäviksi.','Luukku kolahtaa, kun päivän lähetykset pudotetaan sisään.'],
  ['pop.image.wildkids.sv','Ruotsalainen televisio-ohjelma, jossa lapset kilpailevat joukkueina luonnossa.','Leirielämässä tarvitaan yhteistyötä, kun joukkueet kohtaavat ulkoilmahaasteita.'],
  ['pop.tv.melodifestivalen.sv','Ruotsin laulukilpailu, jonka voittaja edustaa maata Euroviisuissa.','Ennen Euroviisuja ruotsalaiset äänestävät suosikkiesityksiään kotimaan kisassa.'],
];

const expressionIds = {
  623:'real-estate',624:'prime-minister',626:'six-pack',628:'ice-cold',629:'x-ray',
  630:'artificial',631:'mother-in-law',632:'famous',633:'self-esteem',634:'runner-up',
  635:'long-term',642:'headquarters',643:'heartbreak',
};
const extraPairs = {
  'slava-table':['Serbialaisen perheen juhlapöytä, johon katetaan ruokia suojeluspyhimyksen kunniaksi.','Perhe kutsuu vieraita kotiin, ja tarjolla voi olla juhlan leipää sekä keitettyä vehnää.'],
  'ivan-day':['Serbialainen kirkollinen juhla, joka muistuttaa Johannes Kastajan syntymästä.','Tähän kesäiseen juhlaan voi kuulua kukkaseppeleiden sitomista.'],
};
const otherPairs = {
  'extension.fr.en.0163':['Pieni luonnollinen vesiuoma, jossa vesi virtaa.','Sen yli voi joskus päästä astumalla kiveltä toiselle.'],
  'legacy.en.0641':['Ilmaus tarkoittaa, että jokin tapahtuu samaan aikaan toisen asian kanssa.','Kun yksi tekee ruokaa, toinen voi samassa ajassa kattaa pöydän.'],
  'legacy.en.0644':['Sana, joka lisää edelliseen väitteeseen uuden perustelun tai tiedon.','Ensimmäisen syyn jälkeen puhuja haluaa tuoda esiin vielä yhden.'],
  'legacy.en.0645':['Ilmaus tarkoittaa joka puolella aluetta tai koko ajanjakson ajan.','Se voi kuvata toimintaa aamusta iltaan tai sen leviämistä huoneesta toiseen.'],
};

const applying = process.argv[2] === 'apply';
const reviewPath = 'src/content/reviews/finnish-continuation-04-2026-11-06.json';
const published = JSON.parse(fs.readFileSync('src/content/published.json'));
const bank = applying ? readReviewedBank() : published;
const review = JSON.parse(fs.readFileSync(reviewPath));
const {exerciseHint} = loadTS('src/content/exercises.ts');
const pairs = new Map();
function add(id, pair) {
  assert.ok(!pairs.has(id), id);
  pairs.set(id, pair);
}
for (const [keys, hint, vagueHint] of groups) {
  for (const key of keys.split(' ')) add(/^\w{2}\.\d{4}$/.test(key) ? 'legacy.' + key : key, [hint, vagueHint]);
}
for (const [id, pair] of Object.entries(otherPairs)) add(id, pair);
for (const [suffix, name] of Object.entries(expressionIds)) {
  const {hint, vagueHint} = expressions.newEntries['shared.expression.' + name];
  add('legacy.en.0' + suffix, [hint, vagueHint]);
}
for (const entry of bank.entries.filter(e => e.reviewStatus === 'published')) {
  const name = /^shared\.extra\.(slava-table|ivan-day)$/.exec(entry.conceptId)?.[1];
  if (name && !pairs.has(entry.entryId)) add(entry.entryId, extraPairs[name]);
}
for (let i = 0; i < 6; i++) {
  const target = bank.entries.find(e => e.entryId === 'legacy.sv.0' + (386 + i) + '.fi');
  const peer = bank.entries.find(e => e.entryId === 'legacy.sr.0' + (615 + i));
  assert.equal(peer.acceptedAnswers[0], target.acceptedAnswers[0]);
  add(peer.entryId, [target.hint, target.vagueHint]);
}

const missing = auditBank(published).ledger
  .filter(row => row.flags.includes('missing-clue-language:fi')).map(row => row.entryId);
if (applying) assert.deepEqual([...pairs.keys()].sort(), missing.sort());
assert.equal(pairs.size, 112);
const englishForms = {
  'open-compound':'Englanniksi osat kirjoitetaan erilleen.',
  'hyphenated-compound':'Englanniksi osat yhdistetään yhdysmerkillä.',
  'closed-compound':'Englanniksi osat kirjoitetaan yhteen.',
};
for (const [id, [meaning, vagueHint]] of pairs) {
  const entry = bank.entries.find(e => e.entryId === id);
  assert.ok(entry, id);
  const form = entry.language === 'sv' && entry.learningGoals?.includes('compound')
    ? 'Ruotsiksi tämä yhdyssana kirjoitetaan yhteen.'
    : entry.language === 'en'
      ? (entry.learningGoals ?? []).map(goal => englishForms[goal]).find(Boolean)
      : undefined;
  const hint = form ? meaning + ' ' + form : meaning;
  assert.ok(hint && vagueHint && hint !== vagueHint, id);
  if (applying) {
    assert.equal(exerciseHint(bank, entry, 'fi'), null, id);
    const previous = review.patches[id];
    if (previous) assert.equal(previous.expectedAnswer, entry.acceptedAnswers[0]);
    review.patches[id] = {expectedAnswer:entry.acceptedAnswers[0], changes:{
      ...previous?.changes, hintTranslations:{...entry.hintTranslations, fi:{hint,vagueHint}},
    }};
  } else {
    const pair = exerciseHint(bank, entry, 'fi');
    assert.equal(pair?.hint, hint, id);
    assert.equal(pair?.vagueHint, vagueHint, id);
  }
}

if (applying) {
  fs.writeFileSync(reviewPath, JSON.stringify(review) + '\n');
} else {
  assert.deepEqual(missing, []);
  console.log({finnishLookups:pairs.size, remainingFinnishAuditGaps:missing.length,
    otherLanguageAuditGaps:auditBank(published).summary.missingClueLookups});
}
