'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const bank = require('../content/source/icelandic-306.json');
const sourceBank = require('../content/source/icelandic-305.json');

const grammarCues = {
  sv: /obestämd plural/u,
  en: /indefinite plural/u,
  sr: /неодређени облик исландске множине/u,
  de: /unbestimmte isländische Mehrzahl/u,
  es: /plural indefinido islandés/u,
  'zh-Hans': /不带定冠词的冰岛语复数/u,
  ja: /定冠詞の付かないアイスランド語の複数/u,
  ko: /정관사 없는 아이슬란드어 복수형/u,
  fr: /pluriel indéfini islandais/u,
  fi: /islannin monikkomuotoa ilman määräistä artikkelia/u,
  nb: /ubestemt flertall på islandsk/u,
  da: /ubestemte islandske flertalsform/u,
  is: /fleirtölu án greinis/u,
};

function verifyBank(draft) {
  assert.equal(draft.id, 'icelandic306');
  assert.equal(draft.baseMain, '8f047d05e456142cfde1b2248c0c030504a880aa');
  assert.equal(draft.stage, 'ordinary-grammar-source-candidate-not-runtime');
  assert.equal(draft.visibleInLanguageOptions, false);
  assert.equal(draft.publishedEntries, 0);
  assert.deepEqual(draft.dependsOn, [sourceBank.id]);
  assert.equal(draft.dependencyDraft, 284);
  assert.equal(draft.rows.length, 1);
  assert.equal(draft.stagedEntries, 1);
  assert.deepEqual(draft.clueLocales, Object.keys(grammarCues));
  assert.equal(draft.sourcePairs, draft.clueLocales.length);
  assert.equal(draft.newNativePairs, 1);
  assert.equal(draft.newAuthoredSupportPairs, 12);

  const row = draft.rows[0];
  const source = sourceBank.rows[0];
  const answer = 'REGNHLÍFASTANDAR';
  const lemma = 'regnhlífastandur';
  const sentence = 'Tveir ___ eru við innganginn á rigningardögum.';

  assert.equal(row.entryId, 'is.ordinary.306.01');
  assert.equal(row.sourceEntryId, source.entryId);
  assert.equal(source.displayWord, 'REGNHLÍFASTANDUR');
  assert.equal(source.conceptId, 'ordinary.common.home-entry-umbrella-stand');
  assert.equal(row.conceptId, 'ordinary.grammar.nominative.plural.indefinite.home-entry-umbrella-stand');
  assert.equal(row.displayWord, answer);
  assert.deepEqual(row.acceptedAnswers, [answer]);
  assert(!draft.excludedFromThisBlock.includes(answer));
  assert.equal(row.language, 'is');
  assert.equal(row.partOfSpeech, 'noun');
  assert.equal(row.grammaticalGender, 'masculine');
  assert.equal(row.grammaticalCase, 'nominative');
  assert.equal(row.grammaticalNumber, 'plural');
  assert.equal(row.definiteness, 'indefinite');
  assert.equal(row.exerciseType, 'grammar-completion');
  assert.deepEqual(row.categoryIds, ['grammar']);
  assert.equal(row.level, 'hard');
  assert.equal(row.sentence, sentence);
  assert(sentence.startsWith('Tveir ___'));

  const evidence = row.formEvidence;
  assert.equal(evidence.kind, 'attested-nominative-plural-form');
  assert.equal(evidence.lemma, lemma);
  assert.equal(evidence.observedForm, answer.toLocaleLowerCase('is-IS'));
  assert.equal(evidence.attestedPhrase.toLocaleUpperCase('is-IS'), answer);
  assert.equal(evidence.attestationScope, 'nominative-plural-heading-and-classification');
  for (const field of ['grammaticalCase', 'grammaticalNumber', 'definiteness']) {
    assert.equal(evidence[field], row[field]);
  }
  assert.equal(evidence.sources.length, 3);
  assert.equal(new Set(evidence.sources.map(item => new URL(item.url).hostname)).size, 3);
  assert.deepEqual(evidence.sources.map(item => item.role), [
    'official-inflection-record',
    'Icelandic-product-category-heading',
    'official-Icelandic-classification-term',
  ]);
  assert.equal(evidence.independentNativeAcceptance, false);

  const pairs = { ...row.hintTranslations, is: row };
  assert.deepEqual(Object.keys(pairs), draft.clueLocales);
  const allClues = new Set();
  for (const [locale, { hint, vagueHint }] of Object.entries(pairs)) {
    assert.notEqual(hint, vagueHint, locale);
    assert(hint.toLocaleLowerCase('is-IS').includes(lemma), locale);
    assert(!vagueHint.toLocaleLowerCase('is-IS').includes(lemma), locale);
    assert.match(vagueHint, grammarCues[locale], locale);
    for (const clue of [hint, vagueHint]) {
      assert(clue.endsWith(' ' + sentence), locale);
      assert.equal(clue.match(/___/gu)?.length, 1, locale);
      assert.equal(clue, clue.trim().normalize('NFC'), locale);
      assert(!clue.toLocaleUpperCase('is-IS').includes(answer), locale);
      allClues.add(clue);
    }
  }
  assert.equal(allClues.size, draft.clueLocales.length * 2);
}

test('one hidden umbrella-stand plural links to Icelandic305 with 13 clue pairs', () => verifyBank(bank));

const mutations = {
  'singular answer': row => { row.acceptedAnswers = ['REGNHLÍFASTANDUR']; },
  'rejected linking-form variant': row => { row.acceptedAnswers = ['REGNHLÍFARSTANDAR']; },
  'wrong case': row => { row.grammaticalCase = 'dative'; },
  'wrong source': row => { row.sourceEntryId = 'is.ordinary.305.99'; },
  'answer leak': row => { row.hint = 'REGNHLÍFASTANDAR. ' + row.hint; },
  'missing plural cue': row => { row.hintTranslations.en.vagueHint = 'Name both holders. ' + row.sentence; },
  'missing locale': row => { delete row.hintTranslations['zh-Hans']; },
  'duplicate clues': row => { row.vagueHint = row.hint; },
  'unverified source reduction': row => { row.formEvidence.sources = row.formEvidence.sources.slice(0, 1); },
  'visible draft': (_, draft) => { draft.visibleInLanguageOptions = true; },
};

for (const [name, mutate] of Object.entries(mutations)) {
  test('rejects ' + name, () => {
    const draft = structuredClone(bank);
    mutate(draft.rows[0], draft);
    assert.throws(() => verifyBank(draft), assert.AssertionError);
  });
}
