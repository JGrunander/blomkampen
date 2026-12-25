import { expect, it } from 'vitest';
import { reviewedOrApprovedClues } from './helpers/approvedClues';

const original = { hint: 'Old clue', vagueHint: 'Old vague clue' };
const entry = { entryId: 'legacy.en.test', language: 'en', hint: 'New clue.', vagueHint: 'New vague clue.' };

it('accepts a changed clue only when the approved flow recorded it', () => {
  const seen = { hint: entry.hint, vagueHint: entry.vagueHint };
  expect(reviewedOrApprovedClues(entry, original, new Set([entry.entryId]))).toEqual(seen);
  expect(reviewedOrApprovedClues(entry, original, new Set())).not.toEqual(seen);
});
