const assert = require("node:assert/strict");
const { test } = require("node:test");

const base = "1d1ae674aea715ed3274577e439725d6cd81d87f";
const locales = ["sv", "en", "sr", "de", "es", "zh-Hans", "ja", "ko", "fr", "fi", "nb", "da", "is"];
const localizations = locales.slice(0, -1);
const expectedCounts = new Map([
  [321, 10],
  [322, 10],
  [323, 10],
  [324, 10],
  [325, 10],
  [326, 2],
]);

const banks = Array.from(expectedCounts, ([id, count]) => ({
  id,
  count,
  data: require("../content/source/icelandic-" + id + ".json"),
}));
const allRows = banks.flatMap(({ data }) => data.rows);
const rowsById = new Map(allRows.map((row) => [row.entryId, row]));

function normalize(value) {
  return value.normalize("NFC").toLocaleLowerCase("is").trim();
}

function validatePair(pair, answer) {
  assert.equal(typeof pair.hint, "string");
  assert.equal(typeof pair.vagueHint, "string");
  assert.ok(pair.hint.trim());
  assert.ok(pair.vagueHint.trim());
  assert.notEqual(normalize(pair.hint), normalize(pair.vagueHint));
  assert.deepEqual(Object.keys(pair).sort(), ["hint", "vagueHint"]);
  assert.ok(!normalize(pair.hint).includes(normalize(answer)), "direct clue contains answer");
  assert.ok(!normalize(pair.vagueHint).includes(normalize(answer)), "vague clue contains answer");
}

for (const { id, count, data } of banks) {
  test(data.id + " hidden source scope and report counts", () => {
    assert.equal(data.id, "icelandic" + id);
    assert.equal(data.baseMain, base);
    assert.equal(data.stage, "ordinary-source-candidate-not-runtime");
    assert.equal(data.visibleInLanguageOptions, false);
    assert.equal(data.publishedEntries, 0);
    assert.equal(data.rows.length, count);
    assert.equal(data.stagedEntries, count);
    assert.deepEqual(data.clueLocales, locales);
    assert.equal(data.sourcePairs, locales.length * count);
    assert.equal(data.newNativePairs, count);
    assert.equal(data.newAuthoredSupportPairs, localizations.length * count);
    assert.equal(data.semanticPairReview.modelAuthoredPairs, data.sourcePairs);
    assert.equal(data.semanticPairReview.independentNativeAcceptance, false);
    assert.deepEqual(data.dependsOn, id === 326 ? ["icelandic321", "icelandic323"] : []);
  });

  for (const [index, row] of data.rows.entries()) {
    test(row.entryId + " " + row.displayWord + " morphology, clues and level", () => {
      assert.equal(row.entryId, "is.ordinary." + id + "." + String(index + 1).padStart(2, "0"));
      assert.equal(row.language, "is");
      assert.equal(row.partOfSpeech, "noun");
      assert.equal(row.grammaticalCase, "nominative");
      assert.equal(row.definiteness, "indefinite");
      assert.deepEqual(row.acceptedAnswers, [row.displayWord]);
      assert.equal(row.displayWord, row.displayWord.normalize("NFC").toLocaleUpperCase("is"));
      assert.match(row.displayWord, /^[\p{Script=Latin}]+$/u);
      assert.match(row.level, /^(easy|medium|hard)$/);
      assert.ok(row.levelReason.trim());
      assert.equal(row.categoryIds.length, 1);

      const evidence = row.usageEvidence;
      assert.equal(normalize(row.displayWord), evidence.attestedForm);
      assert.equal(row.grammaticalGender, { kk: "masculine", kvk: "feminine", hk: "neuter" }[evidence.attestedGender]);
      assert.ok(Number.isInteger(evidence.binId) && evidence.binId > 0);
      assert.ok(evidence.sources.some((item) =>
        item.role === "BÍN-lemma-gender-morphology"
        && item.url === "https://bin.arnastofnun.is/leit/?id=" + evidence.binId));
      assert.equal(evidence.independentNativeAcceptance, false);

      assert.deepEqual(Object.keys(row.hintTranslations), localizations);
      const pairs = [...Object.values(row.hintTranslations), { hint: row.hint, vagueHint: row.vagueHint }];
      for (const pair of pairs) {
        validatePair(pair, row.displayWord);
      }

      if (id === 326) {
        const source = rowsById.get(row.sourceEntryId);
        assert.ok(source);
        assert.equal(source.exerciseType, "vocabulary");
        assert.equal(source.usageEvidence.binId, evidence.binId);
        assert.equal(source.usageEvidence.attestedLemma, evidence.attestedLemma);
        assert.equal(row.grammaticalGender, source.grammaticalGender);
        assert.notEqual(row.displayWord, source.displayWord);
        assert.equal(row.grammaticalNumber, "plural");
        assert.equal(evidence.inflectionTag, "NFFT");
        assert.equal(row.exerciseType, "grammar-completion");
        assert.deepEqual(row.categoryIds, ["practice-number"]);
        assert.equal(row.sentence.match(/___/g)?.length, 1);
        assert.equal(row.conceptId, "ordinary.grammar.nominative.plural.indefinite." + evidence.editorialSense);
        for (const pair of pairs) {
          assert.ok(pair.hint.endsWith(row.sentence));
          assert.ok(pair.vagueHint.endsWith(row.sentence));
        }
      } else {
        assert.equal(row.grammaticalNumber, "singular");
        assert.equal(evidence.attestedLemma, evidence.attestedForm);
        assert.equal(evidence.inflectionTag, "NFET");
        assert.equal(row.exerciseType, "vocabulary");
        assert.equal(row.conceptId, "ordinary.common." + evidence.editorialSense);
      }
    });
  }
}

test("unique stable IDs, concepts, Icelandic answers and per-language clue texts in the entire batch", () => {
  assert.equal(rowsById.size, allRows.length);
  assert.equal(new Set(allRows.map((row) => row.conceptId)).size, allRows.length);
  assert.equal(new Set(allRows.flatMap((row) => row.acceptedAnswers.map(normalize))).size, allRows.length);
  for (const locale of locales) {
    const clues = allRows.flatMap((row) => {
      const pair = locale === "is" ? row : row.hintTranslations[locale];
      return [normalize(pair.hint), normalize(pair.vagueHint)];
    });
    assert.equal(new Set(clues).size, clues.length, locale + " repeats a clue");
  }
  const vocabulary = allRows.filter((row) => row.exerciseType === "vocabulary");
  assert.equal(vocabulary.length, 50);
  assert.equal(allRows.length - vocabulary.length, 2);
  assert.deepEqual(new Set(vocabulary.map((row) => row.level)), new Set(["easy", "medium"]));
});

test("the answer-leak check catches the answer with lower-case spelling", () => {
  assert.throws(() => validatePair({
    hint: "Dæmi með skóreim.",
    vagueHint: "Eitthvað í skónum.",
  }, "SKÓREIM"), /contains answer/);
});
