'use strict';

// Ordinary Blomkampen only. These editorial regression checks use the
// canonical catalog shards, not the generated or ignored published bank.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const cases = [
  {
    shard: '00', id: 'legacy.en.0084', wordLanguage: 'en', clueLanguage: 'de',
    kind: 'hint', answer: 'OLIVE',
    text: 'Ein gedämpfter gelbgrüner Farbton.',
    other: 'Wer zwischen gedämpften Blättern kaum auffallen will, wählt eine unauffällige gelbgrüne Jacke.'
  },
  {
    shard: '00', id: 'legacy.sv.0396', wordLanguage: 'sv', clueLanguage: 'en',
    kind: 'vagueHint', answer: 'ISLAND',
    text: 'Here, glacier ice meets heat from deep inside the Earth.',
    other: 'The country whose capital is Reykjavik.'
  },
  {
    shard: '03', id: 'extension.fr.sv.0096', wordLanguage: 'fr', clueLanguage: 'de',
    kind: 'hint', answer: 'BONBONS',
    text: 'Kleine Leckereien aus Zucker, oft einzeln verpackt.',
    other: 'Werden oft in bunten Tüten verkauft und in kleinen Stücken genascht.'
  },
  {
    shard: '03', id: 'extension.fr.sv.0106', wordLanguage: 'fr', clueLanguage: 'en',
    kind: 'vagueHint', answer: 'RAISIN',
    text: 'It can be enjoyed fresh from a bunch or dried into a sweet snack.',
    other: 'A small fruit that grows in a bunch.'
  },
  {
    shard: '04', id: 'shared.school.legacy.sv.0273.de', wordLanguage: 'de', clueLanguage: 'fr',
    kind: 'hint', answer: 'PAUSE',
    text: 'Court moment entre deux cours où les élèves peuvent se détendre ou jouer.',
    other: 'Le ballon sort quand les livres sont rangés pour un moment.'
  },
  {
    shard: '05', id: 'shared.next.0396.de', wordLanguage: 'de', clueLanguage: 'en',
    kind: 'vagueHint', answer: 'ISLAND',
    text: 'Here, glacier ice meets heat from deep inside the Earth.',
    other: 'The country whose capital is Reykjavik.'
  }
];

const catalog = new Map();
function shardRows(name) {
  if (!catalog.has(name)) {
    const file = path.join(__dirname, '..', 'src', 'content', 'catalog', 'entries-' + name + '.json');
    catalog.set(name, JSON.parse(fs.readFileSync(file, 'utf8')));
  }
  return catalog.get(name);
}

function containsExactAnswer(clue, answer) {
  const normalizedAnswer = answer.normalize('NFC').replace(/[’‘ʼ＇]/gu, "'").trim();
  const normalizedClue = clue.normalize('NFC').replace(/[’‘ʼ＇]/gu, "'");
  const quoted = normalizedAnswer.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
  return new RegExp('(?:^|[^\\p{L}\\p{N}])' + quoted + '(?=$|[^\\p{L}\\p{N}])', 'iu').test(normalizedClue);
}

for (const row of cases) {
  test(row.id + ': preserves playable answer, explicit independent clue and adjacent clue', () => {
    const matches = shardRows(row.shard).filter(e => e.entryId === row.id);
    assert.equal(matches.length, 1, 'entryId must exist exactly once in shard');
    const entry = matches[0];
    assert.equal(entry.reviewStatus, 'published');
    assert.equal(entry.language, row.wordLanguage);
    assert.ok(entry.acceptedAnswers.includes(row.answer));
    const pair = entry.hintTranslations[row.clueLanguage];
    assert.ok(pair, 'clue language must be explicitly available');
    assert.equal(pair[row.kind], row.text);
    assert.equal(pair[row.kind === 'hint' ? 'vagueHint' : 'hint'], row.other);
    for (const accepted of entry.acceptedAnswers) {
      if ([...accepted].filter(char => /[\p{L}\p{N}]/u.test(char)).length < 5) continue;
      assert.equal(containsExactAnswer(pair[row.kind], accepted), false,
        'translated clue must not disclose an accepted answer');
    }
  });
}

test('edited shards still contain the original 1,000 exercises each', () => {
  for (const name of ['00', '03', '04', '05']) {
    assert.equal(shardRows(name).length, 1000, 'catalog shard ' + name);
  }
});

const reviewSources = [
  { source: 'shared.color.olive.de', concept: 'legacy.sv.0084',
    language: 'de', kind: 'hint', expected: 'Ein gedämpfter gelbgrüner Farbton.' },
  { source: 'shared.next.0096.de', concept: 'legacy.sv.0096',
    language: 'de', kind: 'hint', expected: 'Kleine Leckereien aus Zucker, oft einzeln verpackt.' },
  { source: 'legacy.en.0106', concept: 'legacy.sv.0106',
    language: 'en', kind: 'vagueHint', expected: 'It can be enjoyed fresh from a bunch or dried into a sweet snack.' },
  { source: 'legacy.en.0396', concept: 'geo.country.IS',
    language: 'en', kind: 'vagueHint', expected: 'Here, glacier ice meets heat from deep inside the Earth.' },
  { source: 'extension.fr.sv.0273', concept: 'legacy.sv.0273',
    language: 'fr', kind: 'hint', expected: 'Court moment entre deux cours où les élèves peuvent se détendre ou jouer.' }
];

let allEntries;
function entireCatalog() {
  if (!allEntries) {
    const folder = path.join(__dirname, '..', 'src', 'content', 'catalog');
    const meta = JSON.parse(fs.readFileSync(path.join(folder, 'meta.json'), 'utf8'));
    allEntries = meta.entryShards.flatMap(name => JSON.parse(fs.readFileSync(path.join(folder, name), 'utf8')));
  }
  return allEntries;
}

for (const source of reviewSources) {
  test(source.source + ': review source and linked translations are synchronized', () => {
    const folder = path.join(__dirname, '..', 'content', 'source', 'existing-review');
    const review = JSON.parse(fs.readFileSync(path.join(folder, source.language + '.json'), 'utf8'));
    const correction = review.find(row => row.entryId === source.source);
    assert.ok(correction, 'canonical review source must exist');
    assert.equal(correction.conceptId, source.concept);
    assert.equal(correction[source.kind], source.expected);

    const entries = entireCatalog();
    const canonical = entries.filter(row => row.entryId === source.source);
    assert.equal(canonical.length, 1, 'source entry must be unique');
    assert.equal(canonical[0].language, source.language);
    assert.equal(canonical[0][source.kind], source.expected);
    for (const accepted of canonical[0].acceptedAnswers || []) {
      if ([...accepted].filter(char => /[\p{L}\p{N}]/u.test(char)).length < 5) continue;
      assert.equal(containsExactAnswer(canonical[0][source.kind], accepted), false,
        source.source + ': own clue must not reveal its accepted answer');
    }

    const sourceIsUnambiguous = entries.filter(row =>
      row.conceptId === source.concept && row.language === source.language &&
      !row.exerciseKey && row.reviewStatus === 'published'
    ).length === 1;
    let peers = 0;
    for (const row of entries) {
      if (row.entryId === source.source || row.conceptId !== source.concept ||
          row.reviewStatus !== 'published' || row.exerciseKey) continue;
      const linkedSource = row.translationEntryIds?.[source.language];
      if (linkedSource ? linkedSource !== source.source : !sourceIsUnambiguous) continue;
      const translated = row.hintTranslations?.[source.language];
      if (!translated) continue;
      assert.equal(translated[source.kind], source.expected, row.entryId + ': stale translated clue');
      for (const answer of row.acceptedAnswers || []) {
        if ([...answer].filter(char => /[\p{L}\p{N}]/u.test(char)).length < 5) continue;
        assert.equal(containsExactAnswer(translated[source.kind], answer), false,
          row.entryId + ': leaked own answer');
      }
      peers++;
    }
    assert.ok(peers >= 5, 'review source should reach several published language peers');
  });
}
