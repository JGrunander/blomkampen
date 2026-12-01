const assert = require('node:assert/strict');
const { test } = require('node:test');
const { rows } = require('../content/source/icelandic-03.json');

for (const [id, clue] of [
  [
    "is.ordinary.03.27",
    "Två vänner turas om att berätta om sin dag."
  ],
  [
    "is.ordinary.03.32",
    "På födelsedagen räcker du över ett paket som någon annan får behålla."
  ]
]) {
  test(`keeps the reviewed Swedish vague clue for ${id}`, () => {
    const entry = rows.find(row => row.entryId === id);
    assert.equal(entry.hintTranslations.sv.vagueHint, clue);
    assert.notEqual(entry.hintTranslations.sv.hint, clue);
  });
}
