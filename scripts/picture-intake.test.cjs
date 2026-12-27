'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { apply, problem, select, webpSize } = require('./picture-intake.cjs');
const real = fs.readFileSync(path.join(__dirname, '../src/assets/bornholmslek/bildbank/spraklekar-wolf.webp'));
const file = (name = 'spraklekar-harp.webp', bytes = real) => ({ name, bytes, expected: createHash('sha256').update(bytes).digest('hex') });
const ledger = { version: 1, packages: [], blocked: {} };
const drafts = [{ ref: 'drafts/images/shared/P03-1', commit: 'a'.repeat(40), files: [file(), file('spraklekar-wolf.webp')] }];

test('reads the size of the pictures the game already uses', () => assert.deepEqual(webpSize(real), [384, 384]));
test('stops files that are not what the manifest and the game expect', () => {
  assert.equal(problem(file(), new Set()), null);
  assert.equal(problem(file(), new Set(['harp'])), 'bilden finns redan');
  assert.equal(problem({ ...file(), expected: undefined }, new Set()), 'saknas i manifestet');
  assert.equal(problem({ ...file(), expected: '0'.repeat(64) }, new Set()), 'filen är inte den i manifestet');
  assert.equal(problem(file('harpa.webp'), new Set()), 'fel filnamn');
  assert.equal(problem(file('spraklekar-harp.webp', Buffer.from('<svg/>')), new Set()), 'inte en webp-bild');
});
test('offers a package once and never a picture that exists', () => {
  const result = select({ drafts, bank: ['wolf'], ledger });
  assert.deepEqual([result.pictures.map(item => item.id), result.stopped.map(item => item.why)], [['harp'], ['bilden finns redan']]);
  assert.equal(select({ drafts, bank: [], ledger: { packages: [{ kind: 'pictures', commit: 'a'.repeat(40) }] } }).pictures.length, 0);
});
test('adds accepted pictures with their words and records the rest', () => {
  const base = { ...select({ drafts, bank: ['wolf'], ledger }), refused: {}, words: { 1: { en: 'harp' } }, bankWords: { sv: new Set(), en: new Set(['wolf']) }, links: { sv: {}, en: {} }, reviewer: 'claude', date: '2026-12-27', ledger };
  const done = apply(base);
  assert.deepEqual([done.words.en, done.files.length, done.ledger.packages[0].accepted, done.ledger.packages[0].rejected], [{ harp: 'harp' }, 1, ['spraklekar-harp.webp'], { 'spraklekar-wolf.webp': 'bilden finns redan' }]);
  assert.equal(apply({ ...base, refused: { 1: 'fel motiv' } }).files.length, 0);
  assert.throws(() => apply({ ...base, words: {} }), /ord\.json/);
  assert.throws(() => apply({ ...base, words: { 1: { en: 'wolf' } } }), /already has a picture/);
  assert.throws(() => apply({ ...base, reviewer: 'chatgpt' }), /reviewer/);
});
