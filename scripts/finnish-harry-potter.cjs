const assert = require('node:assert/strict');
const fs = require('node:fs');
const {readReviewedBank, loadTS} = require('./content-tools.cjs');
const {auditBank} = require('./audit-existing-content.cjs');

const rows = [
  ['0426', 'HARRY', 'easy', 'Poika, joka selvisi Voldemortin hyökkäyksestä vauvana.', 'Portaiden alla asuvan pojan elämä muuttuu, kun hän saa kirjeen.'],
  ['0427', 'HEDWIG', 'medium', 'Harryn valkoinen tunturipöllö.', 'Velhomaailman posti voi saapua valkoisilla siivillä.'],
  ['0428', 'HAGRID', 'medium', 'Tylypahkan riistanvartija, joka pitää taikaolennoista.', 'Tämä suurikokoinen mies saattaa kasvattaa mökissään vaarallistakin eläintä.'],
  ['0429', 'DOBBY', 'medium', 'Kotitonttu, joka vapautuu Malfoyn perheen palveluksesta.', 'Yksi sukka muuttaa tämän pienen taikaolennon elämän.'],
  ['0430', 'DUMBLEDORE', 'hard', 'Tylypahkan pitkäpartainen rehtori Harryn kouluaikana.', 'Oppilaat kysyvät neuvoa tältä puolikuun muotoisia silmälaseja käyttävältä velholta.'],
  ['0431', 'HERMIONE', 'medium', 'Harryn ystävä, joka lukee ahkerasti ja oppii loitsuja nopeasti.', 'Kun ystäviltä loppuvat keinot, hän osaa etsiä ratkaisua kirjastosta.'],
  ['0432', 'RON', 'easy', 'Harryn punatukkainen ystävä Weasleyn perheestä.', 'Tämä taitava shakinpelaaja välttelisi mieluiten jättiläishämähäkkejä.'],
  ['0433', 'KALKAROS', 'medium', 'Tylypahkan ankara taikajuomien opettaja, jolla on mustat hiukset.', 'Hänen oppitunnillaan kattilat porisevat koulun tyrmissä.'],
  ['0434', 'HUISPAUS', 'hard', 'Velhojen joukkuelaji, jota pelataan lentävillä luudilla.', 'Yhden pelaajan tehtävä on napata pieni kultainen sieppi.'],
  ['0435', 'TYLYPAHKA', 'medium', 'Taikakoulu, jossa Harry ystävineen opiskelee.', 'Koulumatka päättyy linnaan, jossa oppilaat jaetaan neljään tupaan.'],
];

const applying = process.argv[2] === 'apply';
const reviewPath = 'src/content/reviews/finnish-continuation-04-2026-11-06.json';
const levelPath = 'src/content/word-levels-finnish-continuation.json';
const bank = applying ? readReviewedBank() : JSON.parse(fs.readFileSync('src/content/published.json'));
const review = JSON.parse(fs.readFileSync(reviewPath));
const levels = JSON.parse(fs.readFileSync(levelPath));
const {exerciseHint, equivalentEntry} = loadTS('src/content/exercises.ts');
const languages = Object.keys(bank.languageVariants);
let lookups = 0;

for (const [suffix, answer, level, hint, vagueHint] of rows) {
  const conceptId = 'legacy.sv.' + suffix;
  const entryId = conceptId + '.fi';
  const peers = bank.entries.filter(e => e.conceptId === conceptId && e.language !== 'fi' && e.reviewStatus === 'published');
  assert.equal(peers.length, languages.length - 1, conceptId);
  const categoryIds = peers.find(e => e.language === 'sv').categoryIds;
  assert.ok(categoryIds.includes('legacy-4861727279506f74746572'));
  assert.notEqual(hint, vagueHint);
  for (const clue of [hint, vagueHint]) assert.ok(!clue.toLocaleUpperCase('fi').includes(answer), answer);
  if (applying) {
    assert.ok(!bank.entries.some(e => e.language === 'fi' && (e.conceptId === conceptId || e.acceptedAnswers.includes(answer))), entryId);
    review.entries.push({
      entryId, conceptId, language: 'fi', categoryIds, displayWord: answer, acceptedAnswers: [answer], hint, vagueHint,
      difficulty: level === 'easy' ? 'easy' : 'hard', exerciseType: 'vocabulary', reviewStatus: 'published',
      inputAlphabetId: 'fi', partOfSpeech: suffix === '0434' ? 'noun' : 'proper-noun',
      partOfSpeechReviewed: true, learningGoals: [],
    });
    levels.fi[entryId] = {word: answer, level};
    continue;
  }
  const target = bank.entries.find(e => e.entryId === entryId);
  assert.equal(target.acceptedAnswers[0], answer);
  assert.deepEqual(target.categoryIds, categoryIds);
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

if (applying) {
  review.categoryLabels['legacy-4861727279506f74746572'] = {fi: '⚡ Harry Potter'};
  fs.writeFileSync(reviewPath, JSON.stringify(review) + '\n');
  fs.writeFileSync(levelPath, JSON.stringify(levels, null, 2) + '\n');
} else {
  const audit = auditBank(bank).summary;
  console.log({entries: audit.entries, vocabulary: audit.vocabularyEntries, lookups,
    missing: audit.missingClueLookups, finnishMissing: audit.flags['missing-clue-language:fi']});
}
