const assert = require("node:assert/strict");
const { test } = require("node:test");

const base = "1d1ae674aea715ed3274577e439725d6cd81d87f";
const locales = ["sv", "en", "sr", "de", "es", "zh-Hans", "ja", "ko", "fr", "fi", "nb", "da", "is"];
const supportLocales = locales.slice(0, -1);
const ids = [333, 334, 335, 336, 337];
const banks = ids.map((id) => ({ id, data: require("../content/source/icelandic-" + id + ".json") }));
const rows = banks.flatMap(({ data }) => data.rows);

function normalize(value) {
  return value.normalize("NFC").toLocaleLowerCase("is").trim();
}

function validatePair(pair, answer) {
  assert.deepEqual(Object.keys(pair).sort(), ["hint", "vagueHint"]);
  assert.ok(pair.hint.trim());
  assert.ok(pair.vagueHint.trim());
  assert.notEqual(normalize(pair.hint), normalize(pair.vagueHint));
  assert.ok(!normalize(pair.hint).includes(normalize(answer)), "direct clue contains answer");
  assert.ok(!normalize(pair.vagueHint).includes(normalize(answer)), "vague clue contains answer");
}

for (const { id, data } of banks) {
  test(data.id + " hidden-source scope and exact counts", () => {
    assert.equal(data.id, "icelandic" + id);
    assert.equal(data.baseMain, base);
    assert.equal(data.stage, "ordinary-source-candidate-not-runtime");
    assert.equal(data.visibleInLanguageOptions, false);
    assert.equal(data.publishedEntries, 0);
    assert.equal(data.rows.length, 10);
    assert.equal(data.stagedEntries, 10);
    assert.equal(data.sourcePairs, 130);
    assert.equal(data.newNativePairs, 10);
    assert.equal(data.newAuthoredSupportPairs, 120);
    assert.deepEqual(data.clueLocales, locales);
    assert.deepEqual(data.dependsOn, []);
    assert.equal(data.semanticPairReview.modelAuthoredPairs, 130);
    assert.equal(data.semanticPairReview.independentNativeAcceptance, false);
  });

  for (const [index, row] of data.rows.entries()) {
    test(row.entryId + " " + row.displayWord + " schema, morphology and clues", () => {
      assert.equal(row.entryId, "is.ordinary." + id + "." + String(index + 1).padStart(2, "0"));
      assert.equal(row.language, "is");
      assert.equal(row.partOfSpeech, "noun");
      assert.equal(row.grammaticalCase, "nominative");
      assert.equal(row.grammaticalNumber, "singular");
      assert.equal(row.definiteness, "indefinite");
      assert.equal(row.exerciseType, "vocabulary");
      assert.deepEqual(row.acceptedAnswers, [row.displayWord]);
      assert.equal(row.displayWord, row.displayWord.normalize("NFC").toLocaleUpperCase("is"));
      assert.match(row.displayWord, /^[\p{Script=Latin}]+$/u);
      assert.match(row.level, /^(easy|medium)$/);
      assert.ok(row.levelReason.trim());
      assert.equal(row.categoryIds.length, 1);
      assert.equal(row.conceptId, "ordinary.common." + row.usageEvidence.editorialSense);

      const evidence = row.usageEvidence;
      assert.equal(normalize(row.displayWord), evidence.attestedForm);
      assert.equal(evidence.attestedLemma, evidence.attestedForm);
      assert.equal(evidence.inflectionTag, "NFET");
      assert.equal(row.grammaticalGender, { kk: "masculine", kvk: "feminine", hk: "neuter" }[evidence.attestedGender]);
      assert.ok(Number.isInteger(evidence.binId) && evidence.binId > 0);
      assert.ok(evidence.sources.some((item) =>
        item.role === "BÍN-lemma-gender-morphology"
        && item.url === "https://bin.arnastofnun.is/leit/?id=" + evidence.binId));
      assert.equal(evidence.independentNativeAcceptance, false);

      assert.deepEqual(Object.keys(row.hintTranslations), supportLocales);
      for (const pair of Object.values(row.hintTranslations)) validatePair(pair, row.displayWord);
      validatePair({ hint: row.hint, vagueHint: row.vagueHint }, row.displayWord);
    });
  }
}

test("50 unique stable IDs, concepts and Icelandic answers", () => {
  assert.equal(rows.length, 50);
  assert.equal(new Set(rows.map((row) => row.entryId)).size, 50);
  assert.equal(new Set(rows.map((row) => row.conceptId)).size, 50);
  assert.equal(new Set(rows.flatMap((row) => row.acceptedAnswers.map(normalize))).size, 50);
});

test("all 650 language pairs are present and direct/vague texts are distinct", () => {
  let count = 0;
  for (const row of rows) {
    for (const locale of locales) {
      const pair = locale === "is" ? { hint: row.hint, vagueHint: row.vagueHint } : row.hintTranslations[locale];
      assert.notEqual(normalize(pair.hint), normalize(pair.vagueHint));
      count += 1;
    }
  }
  assert.equal(count, 650);
});

test("the answer-leak guard rejects lower-case answer disclosure", () => {
  assert.throws(() => validatePair({
    hint: "Dæmi með sundlaug.",
    vagueHint: "Staður með vatni.",
  }, "SUNDLAUG"), /contains answer/);
});
