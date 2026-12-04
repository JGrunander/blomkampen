const assert = require('node:assert/strict');
const fs = require('node:fs');
const {readReviewedBank, loadTS} = require('./content-tools.cjs');

// Traditional text only, with no modern arrangement or recording.
// https://kansalliskirjasto.finna.fi/Record/fikka.4898680
// https://verkkoarkisto.kansalliskirjasto.fi/va/index.php/videos/video/%2A7F0A_yETcvY
// https://www.isof.se/minoritetssprak/suomi/kielenedistaminen/suomea-perheen-pienimmille/lorupussi/janis-istui-maassa
const rows = [
  ['piiri.1', 'Piiri pieni pyörii', '＿＿＿ siinä hyörii.', 'LAPSET', 'easy', 'noun', {
    fi:['Keitä laululeikissä liikkuu piirissä?','Sanan yksikkö tarkoittaa pientä ihmistä. Etsi monikko.'],
    sv:['Vilka rör sig i ringen i sångleken?','Ordet står i plural och syftar på människor som ännu inte är vuxna.'],
    en:['Who moves around in the circle in this singing game?','Use the plural for people who are not yet grown up.'],
    sr:['Ко се креће у кругу у овој игри уз песму?','Тражи се множина за оне који још нису одрасли.'],
    de:['Wer bewegt sich bei diesem Singspiel im Kreis?','Gesucht ist der Plural für Menschen, die noch nicht erwachsen sind.'],
    es:['¿Quiénes se mueven en el corro de este juego cantado?','Busca el plural de quienes todavía no son adultos.'],
    fr:['Qui bouge dans la ronde de cette chanson ?','Cherche le pluriel qui désigne des personnes encore jeunes.'],
    'zh-Hans':['谁在这个唱歌游戏里围成圈活动？','要填复数，指还没有长大成人的人。'],
    ja:['この歌遊びで輪になって動くのはだれ？','まだ大人になっていない人たちを表す複数形だよ。'],
    ko:['이 노래 놀이에서 원을 그리며 움직이는 사람은 누구일까요?','아직 어른이 되지 않은 사람들을 가리키는 복수형이에요.'],
  }],
  ['piiri.2', 'Piiri pieni pyörii', 'Lapset siinä ＿＿＿.', 'HYÖRII', 'hard', 'verb', {
    fi:['Laulun verbi tarkoittaa vilkasta liikkumista sinne tänne.','Piirissä on vilinää. Riimi sopii sanaan pyörii.'],
    sv:['Verb i visan för att röra sig livligt hit och dit.','Det är fart i ringen. Det finska ordet rimmar på pyörii.'],
    en:['A verb in the song meaning to bustle about.','The circle is full of movement. The Finnish word rhymes with pyörii.'],
    sr:['Глагол из песме који значи живахно се кретати тамо-амо.','У кругу је живо. Финска реч се римује са pyörii.'],
    de:['Das Verb im Lied bedeutet, lebhaft hin und her zu laufen.','Im Kreis ist viel los. Das finnische Wort reimt sich auf pyörii.'],
    es:['El verbo de la canción significa moverse con animación de un lado a otro.','Hay mucho movimiento en el corro. La palabra finesa rima con pyörii.'],
    fr:['Ce verbe de la chanson signifie bouger avec entrain dans tous les sens.','Il y a du mouvement dans la ronde. Le mot finnois rime avec pyörii.'],
    'zh-Hans':['歌中的这个动词表示活泼地来回走动。','圈里热热闹闹。这个芬兰语词和 pyörii 押韵。'],
    ja:['歌に出てくる、元気にあちこち動くという意味の動詞。','輪の中はにぎやか。このフィンランド語は pyörii と韻を踏むよ。'],
    ko:['노래에서 이리저리 활발하게 움직인다는 뜻의 동사예요.','원 안이 북적여요. 이 핀란드어 단어는 pyörii와 운이 맞아요.'],
  }],
  ['janis.1', 'Jänis istui maassa', 'mikä sull’ on ＿＿＿,', 'JÄNÖNEN', 'medium', 'noun', {
    fi:['Hellittelevä nimitys pitkäkorvaiselle jänikselle.','Laulaja puhuttelee eläintä, joka tavallisesti loikkii.'],
    sv:['Smeknamn på den långörade haren.','Sångaren talar direkt till djuret som brukar skutta.'],
    en:['An affectionate name for the long-eared hare.','The singer speaks directly to an animal that usually bounds along.'],
    sr:['Назив од миља за дугоухог зеца.','Певач се обраћа животињи која обично скакуће.'],
    de:['Ein Kosename für den langohrigen Hasen.','Im Lied wird das Tier angesprochen, das sonst umherhoppelt.'],
    es:['Nombre cariñoso para la liebre de orejas largas.','En la canción se habla directamente al animal que suele ir a saltos.'],
    fr:['Petit nom affectueux du lièvre aux longues oreilles.','Dans la chanson, on s’adresse à l’animal qui se déplace d’habitude par bonds.'],
    'zh-Hans':['对长耳朵野兔的亲昵称呼。','歌里直接叫住了这只平时蹦蹦跳跳的动物。'],
    ja:['長い耳を持つノウサギの、親しみを込めた呼び名。','歌っている人は、ふだんぴょんぴょん跳ぶ動物に話しかけているよ。'],
    ko:['귀가 긴 산토끼를 다정하게 부르는 말이에요.','노래하는 사람이 평소 깡충깡충 뛰는 동물에게 말을 걸어요.'],
  }],
  ['janis.2', 'Jänis istui maassa', 'kun et enää ＿＿＿?', 'HYPPELE', 'medium', 'verb', {
    fi:['Liikkua pienin toistuvin hypyin. Valitse muoto sanan et jälkeen.','Pitkäkorvainen eläin on pysähtynyt eikä enää ponnista jalalta toiselle.'],
    sv:['Förflytta sig med flera små hopp. Välj verbformen efter et.','Det långörade djuret har stannat och skuttar inte längre.'],
    en:['Move by making repeated little jumps. Use the form that follows et.','The long-eared animal has stopped and is no longer bouncing along.'],
    sr:['Кретати се малим узастопним скоковима. Употреби облик који иде после et.','Дугоуха животиња је стала и више не скакуће.'],
    de:['Sich in kleinen Sprüngen fortbewegen. Wähle die Form nach et.','Das langohrige Tier ist stehen geblieben und hoppelt nicht mehr.'],
    es:['Moverse dando saltitos seguidos. Usa la forma que va después de et.','El animal de orejas largas se ha detenido y ya no va a saltitos.'],
    fr:['Se déplacer par petits bonds répétés. Choisis la forme qui suit et.','L’animal aux longues oreilles s’est arrêté et ne bondit plus.'],
    'zh-Hans':['连续小跳着移动。选择接在 et 后的动词形式。','长耳朵的动物停了下来，不再蹦跳。'],
    ja:['小さなジャンプを繰り返して進むこと。et の後に来る形を選ぼう。','耳の長い動物は止まってしまい、もうぴょんぴょん跳ばないよ。'],
    ko:['작은 뜀을 여러 번 이어서 움직인다는 뜻이에요. et 뒤에 오는 형태를 고르세요.','귀가 긴 동물이 멈춰서 더는 깡충깡충 뛰지 않아요.'],
  }],
];

const applying = process.argv[2] === 'apply';
const reviewPath = 'src/content/reviews/finnish-continuation-04-2026-11-06.json';
const levelPath = 'src/content/word-levels-finnish-continuation.json';
const bank = applying ? readReviewedBank() : JSON.parse(fs.readFileSync('src/content/published.json'));
const review = JSON.parse(fs.readFileSync(reviewPath));
const levels = JSON.parse(fs.readFileSync(levelPath));
const {exerciseHint} = loadTS('src/content/exercises.ts');
const categoryId = 'legacy-4261726e7669736f72';
const languages = Object.keys(bank.languageVariants);
let lookups = 0;

for (const [key, title, prompt, answer, level, partOfSpeech, clues] of rows) {
  const conceptId = 'nursery.lyric.fi-' + key;
  const entryId = conceptId + '.fi';
  assert.ok([...answer].every(letter => bank.languageVariants.fi.alphabet.includes(letter)));
  assert.ok(![title,prompt].some(s => s.toLocaleUpperCase('fi').includes(answer)));
  assert.equal((prompt.match(/＿+/gu) ?? []).length, 1);
  assert.deepEqual(Object.keys(clues).sort(), [...languages].sort());
  const [hint, vagueHint] = clues.fi;
  for (const [direct, indirect] of Object.values(clues)) {
    assert.ok(direct && indirect && direct !== indirect);
    assert.ok(![direct,indirect].some(s => s.toLocaleUpperCase('fi').includes(answer)));
  }
  if (applying) {
    assert.ok(!bank.entries.some(e => e.entryId === entryId));
    const hintTranslations = Object.fromEntries(languages.filter(lang => lang !== 'fi')
      .map(lang => [lang,{hint:clues[lang][0], vagueHint:clues[lang][1]}]));
    review.entries.push({
      entryId, conceptId, language:'fi', categoryIds:[categoryId], displayWord:answer,
      acceptedAnswers:[answer], hint, vagueHint, difficulty:level === 'easy' ? 'easy' : 'hard',
      exerciseType:'nursery-lyric', reviewStatus:'published', inputAlphabetId:'fi',
      partOfSpeech, lyricPrompt:prompt, lyricSongTitle:title, hintTranslations,
    });
    levels.fi[entryId] = {word:answer,level};
  } else {
    const entry = bank.entries.find(e => e.entryId === entryId);
    assert.equal(entry.lyricPrompt, prompt);
    assert.equal(entry.lyricSongTitle, title);
    assert.equal(levels.fi[entryId].level, level);
    for (const lang of languages) {
      const clue = exerciseHint(bank, entry, lang);
      assert.equal(clue?.hint, clues[lang][0]);
      assert.equal(clue?.vagueHint, clues[lang][1]);
      lookups++;
    }
  }
}
if (applying) {
  review.categoryLabels[categoryId] = {...review.categoryLabels[categoryId], fi:'🎵 Lastenlaulut'};
  fs.writeFileSync(reviewPath, JSON.stringify(review) + '\n');
  fs.writeFileSync(levelPath, JSON.stringify(levels, null, 2) + '\n');
} else {
  console.log({rounds:rows.length, lookups});
}
