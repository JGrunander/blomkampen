'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { PRODUCER_STATUS, approve, readableRows } = require('./clue-review.cjs');
const row = (extra = {}) => ({ ref: 'drafts/clues/sv/B001', blob: 'a'.repeat(40), language: 'sv', entryId: 'x.1', field: 'hint', id: 'x.1:direct', previous: 'gammal', next: 'En ny ledtråd.',
  reason: 'missing-independent-approval', holds: [PRODUCER_STATUS], ...extra });
const ledger = { version: 1, packages: [], blocked: {} };

test('offers only ordinary waiting rows from numbered packages', () => {
  assert.equal(readableRows([row()], ledger).length, 1);
  for (const extra of [{ ref: 'drafts/clues/sv/old' }, { reason: 'conflicting-alternatives' }, { holds: [PRODUCER_STATUS, 'open-pr: #1'] }]) assert.deepEqual(readableRows([row(extra)], ledger), []);
  assert.deepEqual(readableRows([row()], { packages: [{ kind: 'clues', blob: 'a'.repeat(40) }] }), []);
});
test('approves exactly what was read, and records what was refused', () => {
  const result = approve({ rows: [row(), row({ entryId: 'x.2', id: 'x.2:direct' })], refused: { 2: 'svårare än svaret' }, reviewer: 'claude', date: '2026-12-27', register: { version: 1 }, ledger });
  assert.equal(result.approved, 1);
  assert.deepEqual(result.register.clueApprovals.map(item => [item.entryId, item.next, item.approved, item.acknowledgedHolds]), [['x.1', 'En ny ledtråd.', true, [PRODUCER_STATUS]]]);
  assert.deepEqual(result.ledger.packages[0].rejected, { 'x.2:direct': 'svårare än svaret' });
  assert.throws(() => approve({ rows: [row()], refused: {}, reviewer: 'chatgpt', date: '2026-12-27', register: {}, ledger }), /reviewer/);
  assert.throws(() => approve({ rows: [row()], refused: { 5: 'x' }, reviewer: 'claude', date: '2026-12-27', register: {}, ledger }), /Unknown/);
});
