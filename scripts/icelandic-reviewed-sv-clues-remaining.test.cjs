const assert = require('node:assert/strict');
const { test } = require('node:test');

const expected = [
  [
    require('../content/source/icelandic-01.json').rows,
    'is.ordinary.01.07',
    'vagueHint',
    'En varm tröja kan börja sin resa när ullen klipps på ängen.',
  ],
  [
    require('../content/source/icelandic-11.json').rows,
    'is.ordinary.11.28',
    'hint',
    'Ett havsdjur med simfötter som ofta vilar på klippor eller is.',
  ],
  [
    require('../content/source/icelandic-19.json').rows,
    'is.ordinary.19.12',
    'hint',
    'En lång, smal tygremsa som knyts runt halsen över en skjorta.',
  ],
];

for (const [rows, id, field, clue] of expected) {
  test(`keeps the reviewed Swedish ${field} for ${id}`, () => {
    const entry = rows.find((row) => row.entryId === id);
    assert.ok(entry, `missing ${id}`);
    assert.equal(entry.hintTranslations.sv[field], clue);
    assert.notEqual(entry.hintTranslations.sv.hint, entry.hintTranslations.sv.vagueHint);
  });
}
