const assert = require('node:assert/strict');
const fs = require('node:fs');
const {readReviewedBank, loadTS} = require('./content-tools.cjs');

const beginner = [
  ['adjective.big','GRANDE','SUURI'], ['adjective.small','PEQUEÑO','PIENI'],
  ['adjective.long','LARGO','PITKÄ'], ['adjective.short','CORTO','LYHYT'],
  ['adjective.wide','ANCHO','LEVEÄ'], ['adjective.narrow','ESTRECHO','KAPEA'],
  ['adjective.thick','GRUESO','PAKSU'], ['adjective.thin','DELGADO','OHUT'],
  ['adjective.heavy','PESADO','PAINAVA'], ['adjective.light','LIGERO','KEVYT'],
  ['adjective.high','ALTO','KORKEA'], ['adjective.low','BAJO','MATALA'],
  ['adjective.fast','RÁPIDO','NOPEA'], ['adjective.slow','LENTO','HIDAS'],
  ['adjective.warm','CÁLIDO','LÄMMIN'], ['adjective.cold','FRÍO','KYLMÄ'],
  ['adjective.new','NUEVO','UUSI'], ['adjective.old','VIEJO','VANHA'],
  ['adjective.young','JOVEN','NUORI'], ['adjective.clean','LIMPIO','PUHDAS'],
  ['adjective.dirty','SUCIO','LIKAINEN'], ['adjective.wet','MOJADO','MÄRKÄ'],
  ['adjective.dry','SECO','KUIVA'], ['adjective.soft','BLANDO','PEHMEÄ'],
  ['adjective.hard','DURO','KOVA'],
  ['verb.walk','CAMINAR','KÄVELLÄ'], ['verb.crawl','GATEAR','KONTATA'],
  ['verb.talk','HABLAR','PUHUA'], ['verb.cry','LLORAR','ITKEÄ'],
  ['verb.listen','ESCUCHAR','KUUNNELLA'], ['verb.look','MIRAR','KATSOA'],
  ['verb.study','ESTUDIAR','OPISKELLA'], ['verb.ask','PREGUNTAR','KYSYÄ'],
  ['verb.give','DAR','ANTAA'], ['verb.take','TOMAR','OTTAA'],
  ['verb.carry','LLEVAR','KANTAA'], ['verb.hold','SOSTENER','PIDELLÄ'],
  ['verb.wash','LAVAR','PESTÄ'], ['verb.sit','SENTARSE','ISTUUTUA'],
  ['noun.01','SOMBRERO','HATTU'], ['noun.02','CUERDA','KÖYSI'],
  ['noun.03','JABÓN','SAIPPUA'], ['noun.04','JARRÓN','MALJAKKO'],
  ['noun.05','CUENCO','KULHO'], ['noun.06','PEINE','KAMPA'],
  ['noun.07','AGUJA','NEULA'], ['noun.08','HILO','LANKA'],
  ['noun.09','TIJERAS','SAKSET'], ['noun.10','CAJA','LAATIKKO'],
  ['noun.12','TAZA','KUPPI'], ['noun.13','CESTA','KORI'],
];
const shared = [
  ['ham','JAMÓN','KINKKU'], ['0446','CORDERO','KARITSA'],
  ['0448','ESTRELLA','TÄHTI'], ['0449','ARAÑA','HÄMÄHÄKKI'],
  ['0450','AUTOBÚS','BUSSI'], ['0451','ARDILLA','ORAVA'],
  ['0452','LUZ DEL SOL','AURINGONPAISTE'], ['0454','ZORRO','KETTU'],
  ['0455','PAPÁ NOEL','JOULUPUKKI'], ['0456','OSO','KARHU'],
  ['0458','LUNA','KUU'], ['0459','HERMANO','MUNKKI'],
];
const sitDown = {
  fi:['Laskeutua istuma-asentoon tuolille tai muulle alustalle.','Olet vielä seisaallasi. Tee näin, kun sinulle tarjotaan tuolia.'],
  sv:['Sänka kroppen tills man sitter på en stol eller annan yta.','Du står upp när någon erbjuder dig en stol. Vad gör du då?'],
  en:['Lower yourself onto a seat so that you end up sitting.','You are still standing when someone offers you a chair. What do you do next?'],
  sr:['Спустити се на столицу или другу подлогу тако да седиш.','Још стојиш кад ти неко понуди столицу. Шта урадиш?'],
  de:['Sich auf einen Stuhl oder eine andere Sitzfläche niederlassen.','Du stehst noch, als dir jemand einen Stuhl anbietet. Was tust du dann?'],
  es:['Pasar de estar de pie a quedar apoyado sobre las nalgas.','Todavía estás de pie cuando alguien te ofrece una silla. ¿Qué haces?'],
  fr:['Passer de la position debout à la position assise.','Tu es debout et quelqu’un te propose une chaise. Que fais-tu ensuite ?'],
  'zh-Hans':['从站立变为坐着，把身体落到座位上。','有人给还站着的你让了一个座位，你接下来会怎么做？'],
  ja:['立っている姿勢から腰を下ろすこと。','まだ立っているときにいすを勧められたら、次に何をする？'],
  ko:['서 있다가 몸을 낮추어 자리에 엉덩이를 대는 동작이에요.','아직 서 있는데 누군가 의자를 내주면 다음에 무엇을 할까요?'],
};

const rows = [
  ...beginner.map(([key,...rest]) => ['beginner.es.20261104.basic.' + key,...rest]),
  ...shared.map(([key,...rest]) => ['shared.next.' + key + '.es',...rest]),
];
const applying = process.argv[2] === 'apply';
const reviewPath = 'src/content/reviews/finnish-continuation-04-2026-11-06.json';
const levelPath = 'src/content/word-levels-finnish-continuation.json';
const bank = applying ? readReviewedBank() : JSON.parse(fs.readFileSync('src/content/published.json'));
const review = JSON.parse(fs.readFileSync(reviewPath));
const levels = JSON.parse(fs.readFileSync(levelPath));
const {exerciseHint, equivalentEntry} = loadTS('src/content/exercises.ts');
const languages = Object.keys(bank.languageVariants);
const missing = bank.entries.filter(e => e.language === 'es' && e.exerciseType === 'vocabulary' &&
  e.reviewStatus === 'published' && !e.entryId.startsWith('exam.') && !equivalentEntry(bank,e,'fi'));
if (applying) assert.deepEqual(missing.map(e => e.entryId).sort(), rows.map(row => row[0]).sort());
else assert.equal(missing.length, 0);

let lookups = 0;
for (const [id, spelling, answer] of rows) {
  const source = bank.entries.find(e => e.entryId === id);
  assert.equal(source.acceptedAnswers[0], spelling, id);
  const targets = bank.entries.filter(e => e.language === 'fi' && e.exerciseType === 'vocabulary' &&
    e.reviewStatus === 'published' && e.acceptedAnswers.includes(answer));
  if (applying) {
    let targetId;
    if (answer === 'ISTUUTUA') {
      assert.equal(targets.length, 0);
      assert.ok([...answer].every(c => bank.languageVariants.fi.alphabet.includes(c)));
      targetId = source.conceptId + '.fi';
      const clues = Object.fromEntries(languages.map(lang => [lang,{hint:sitDown[lang][0],vagueHint:sitDown[lang][1]}]));
      const {fi, ...hintTranslations} = clues;
      review.entries.push({
        entryId:targetId, conceptId:source.conceptId, language:'fi', categoryIds:source.categoryIds,
        displayWord:answer, acceptedAnswers:[answer], ...fi, hintTranslations,
        difficulty:'hard', exerciseType:'vocabulary', reviewStatus:'published', inputAlphabetId:'fi',
        partOfSpeech:'verb', partOfSpeechReviewed:true, learningGoals:[], translationEntryIds:{es:id},
      });
      levels.fi[targetId] = {word:answer,level:'medium'};
    } else {
      assert.equal(targets.length, 1, answer);
      targetId = targets[0].entryId;
    }
    const previous = review.patches[id];
    if (previous) assert.equal(previous.expectedAnswer, spelling);
    const changes = {...previous?.changes,translationEntryIds:{...source.translationEntryIds,fi:targetId}};
    if (spelling === 'HERMANO') {
      changes.hintTranslations = {...source.hintTranslations,fi:exerciseHint(bank,targets[0],'fi')};
    }
    review.patches[id] = {expectedAnswer:spelling,changes};
  } else {
    assert.equal(targets.length, 1, answer);
    assert.equal(equivalentEntry(bank,source,'fi')?.entryId,targets[0].entryId,id);
    if (answer === 'ISTUUTUA') assert.equal(levels.fi[targets[0].entryId].level,'medium');
    for (const [entry,lang] of [[source,'fi'],...languages.map(lang => [targets[0],lang])]) {
      const pair = exerciseHint(bank,entry,lang);
      assert.ok(pair?.hint && pair.vagueHint && pair.hint !== pair.vagueHint, entry.entryId + ' ' + lang);
      lookups++;
    }
  }
}
if (applying) {
  fs.writeFileSync(reviewPath,JSON.stringify(review)+'\n');
  fs.writeFileSync(levelPath,JSON.stringify(levels,null,2)+'\n');
} else {
  console.log({linked:rows.length,lookups,remainingSpanishVocabulary:missing.length});
}
