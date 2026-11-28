import {describe, expect, it} from 'vitest';
import {resolveIcelandicOrdinaryLaunch} from '@/content/icelandicOrdinaryRelease';
import {publishedCatalog, publishedIcelandicOrdinaryLaunch} from '@/content/runtime';
import {bank, icelandic, levels, review, swedishCat} from './fixtures/icelandicLaunch';

const release = {review, levels};

describe('Icelandic launch from built content', () => {
  it('keeps the current built catalogue without Icelandic activation', () => {
    expect(publishedIcelandicOrdinaryLaunch).toBeUndefined();
    expect(resolveIcelandicOrdinaryLaunch(publishedCatalog, release)).toBeUndefined();
  });

  it('accepts the built vocabulary and matching review and levels together', () => {
    expect(resolveIcelandicOrdinaryLaunch(bank, release)).toEqual({bank, review, levels});
  });

  it('requires actual approvals and rejects absent or malformed records', () => {
    for (const value of [
      undefined, null, {}, {review}, {review: {...review, devices: undefined}, levels},
      {review: {...review, menus: {...review.menus, wordOptionAccepted: 'true'}}, levels},
      {review: {...review, devices: {...review.devices, ipadAccepted: false}}, levels},
      {review: {...review, startBank: {...review.startBank, selectionDigest: 'stale'}}, levels},
    ]) {
      expect(resolveIcelandicOrdinaryLaunch(bank, value)).toBeUndefined();
    }
  });

  it('rejects missing, draft or changed entries and incomplete difficulty decisions', () => {
    const [entry, ...others] = icelandic;
    for (const entries of [
      [...others, swedishCat],
      [{...entry, reviewStatus: 'draft'} as typeof entry, ...others, swedishCat],
      [{...entry, acceptedAnswers: ['BREYTT']}, ...others, swedishCat],
    ]) {
      expect(resolveIcelandicOrdinaryLaunch({...bank, entries}, release)).toBeUndefined();
    }
    const { [entry.entryId]: decision, ...missingLevel } = levels;
    expect(resolveIcelandicOrdinaryLaunch(bank, {review, levels: missingLevel})).toBeUndefined();
    expect(resolveIcelandicOrdinaryLaunch(bank, {review, levels: {...levels, unexpected: decision}})).toBeUndefined();
    for (const invalid of [
      {...decision, word: 'BREYTT'},
      {...decision, level: 'expert'},
      {...decision, level: decision.level === 'easy' ? 'medium' : 'easy'},
    ]) {
      expect(resolveIcelandicOrdinaryLaunch(bank, {
        review, levels: {...missingLevel, [entry.entryId]: invalid},
      })).toBeUndefined();
    }
  });
});
