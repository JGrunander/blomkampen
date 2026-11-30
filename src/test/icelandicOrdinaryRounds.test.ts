import {describe, expect, it} from 'vitest';
import {type ExerciseEntry} from '@/content/exercises';
import {createIcelandicOrdinaryRoundPicker} from '@/content/icelandicOrdinaryRounds';
import {ICELANDIC_ORDINARY_START_BANK as startBank} from '@/content/icelandicOrdinaryStartBank';
import frozenWords from '@/content/icelandicOrdinaryStartBankWords.json';

import {bank, icelandic, levels, review, swedishCat} from './fixtures/icelandicLaunch';

const picker = (entries: ExerciseEntry[]) =>
  createIcelandicOrdinaryRoundPicker({...bank, entries}, review, levels, () => 0);

describe('ordinary Icelandic cross-language rounds', () => {
  it('keeps both directions, answer and clues independent', () => {
    const pick = picker(bank.entries)!;
    expect(pick('is', 'sv', 'easy')).toMatchObject({
      wordLanguage: 'is', clueLanguage: 'sv', level: 'easy',
      hint: 'Direkt provledtråd', vagueHint: 'Vag provledtråd',
    });
    expect(pick('sv', 'is', 'easy')).toMatchObject({
      entryId: 'legacy.sv.0000', word: 'KATT', wordLanguage: 'sv', clueLanguage: 'is',
      hint: 'Bein vísbending', vagueHint: 'Óljós vísbending',
    });
    expect(pick('sv', 'is', 'hard')).toBeUndefined();
    expect(pick('sv', 'sv', 'easy')).toBeUndefined();
  });

  it('visits every frozen item without repeats in each explicit level', () => {
    const pick = picker(bank.entries)!;
    for (const level of ['easy', 'medium', 'hard'] as const) {
      expect(pick.countWords('is', level)).toBe(startBank.counts[level]);
      const ids = new Set(Array.from({length: startBank.counts[level]}, () => pick('is', 'sv', level)?.entryId));
      expect(ids).not.toContain(undefined);
      expect(ids).toEqual(new Set(frozenWords.filter(([id]) => levels[id].level === level).map(([id]) => id)));
    }
  });

  it('counts repeated Swedish answers once per level, just like the playable deck', () => {
    const moon = {...swedishCat, entryId: 'legacy.sv.0143', displayWord: 'MÅNE', acceptedAnswers: ['MÅNE']};
    const pick = picker([...bank.entries, moon, {...moon, entryId: 'legacy.sv.0458'}])!;
    expect(pick.countWords('sv', 'easy')).toBe(2);
    expect(pick.countWords('sv', 'hard')).toBe(0);
    expect(new Set([pick('sv', 'is', 'easy')?.word, pick('sv', 'is', 'easy')?.word]))
      .toEqual(new Set(['KATT', 'MÅNE']));
  });

  it('fails closed on pending review, stale levels or missing vague clues', () => {
    expect(createIcelandicOrdinaryRoundPicker(bank, {...review, devices: {...review.devices, ipadAccepted: false}}, levels))
      .toBeUndefined();
    expect(createIcelandicOrdinaryRoundPicker(bank, review, {...levels, [icelandic[0].entryId]: {word: 'STALE', level: 'easy'}}))
      .toBeUndefined();
    const withoutPair = {...icelandic[0], hintTranslations: {sv: {hint: 'Only one clue'}}};
    expect(picker([withoutPair, ...icelandic.slice(1), swedishCat])).toBeUndefined();
    expect(picker(icelandic)).toBeUndefined();
  });

  it('accepts an explicit approved peer ID and excludes links to words outside launch scope', () => {
    const cat = {...swedishCat, conceptId: 'other-concept', translationEntryIds: {is: icelandic[0].entryId}};
    expect(picker([...icelandic, cat])?.('sv', 'is', 'easy')?.word).toBe('KATT');
    const outside = {...icelandic[0], conceptId: cat.conceptId, entryId: 'is.outside.launch'};
    expect(picker([...icelandic, outside, {...cat, translationEntryIds: {is: outside.entryId}}])).toBeUndefined();
  });
});
