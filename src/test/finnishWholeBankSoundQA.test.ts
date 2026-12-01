import { describe, expect, it } from 'vitest';
import source from '../content/finnishListeningPath.json';
import { additionalFinnishSentences, additionalFinnishSyllables } from '../content/finnishListeningExpansion20261112';
import { finnishFollowupSentences, finnishFollowupSyllables } from '../content/finnishListeningFollowup20261112';
import { finnishNextSentences, finnishNextSyllables } from '../content/finnishListeningNext20261112';
import { finnishMoreSentences, finnishMoreSyllables } from '../content/finnishListeningMore20261112';
import { finnishExtraSentences, finnishExtraSyllables } from '../content/finnishListeningExtra20261112';
import { finnishReviewSentences, finnishReviewSyllables } from '../content/finnishListeningReview20261112';
import { finnishAuditSentences, finnishAuditSyllables } from '../content/finnishListeningAudit20261112';
import { finnishPictures, finnishSentenceRounds, finnishTapRounds, finnishQuantityRounds } from '../content/finnishListeningPath';
import { playableSoundRounds } from '../content/playableSoundRounds';
import { createSoundPlayDeck, soundRoundIdentity, soundRoundStage } from '../content/soundRoundQueue';

// Entire Finnish oral bank, not only the newest block. A distractor shuffle
// never counts as a new base task. This is SOURCE QA, not a fi-FI audio test.
const sentences = [
  ...additionalFinnishSentences,
  ...finnishFollowupSentences,
  ...finnishNextSentences,
  ...finnishMoreSentences,
  ...finnishExtraSentences,
  ...finnishReviewSentences,
  ...finnishAuditSentences,
] as const;
const syllables = [
  ...source.syllables.map(({word,count,segments}) => [word,count,segments] as const),
  ...additionalFinnishSyllables,
  ...finnishFollowupSyllables,
  ...finnishNextSyllables,
  ...finnishMoreSyllables,
  ...finnishExtraSyllables,
  ...finnishReviewSyllables,
  ...finnishAuditSyllables,
] as const;

describe('Finnish Bornholmslek: all retained source tasks', () => {
  it('validates every sentence as an explicitly authored spoken-word count', () => {
    expect(sentences).toHaveLength(256);
    const seen = new Set<string>();
    const playable = finnishSentenceRounds();
    expect(playable).toHaveLength(sentences.length);
    for (const [i,[phrase,count,words]] of sentences.entries()) {
      const key=phrase.normalize('NFC').toLocaleLowerCase('fi');
      expect(seen.has(key),phrase).toBe(false);
      seen.add(key);
      expect(words.join(' '),phrase).toBe(phrase);
      expect(words).toHaveLength(count);
      expect(phrase.split(/\s+/u)).toHaveLength(count);
      expect(count).toBeGreaterThanOrEqual(2);
      expect(count).toBeLessThanOrEqual(6);
      expect(playable[i]).toEqual([phrase+'.',String(count),[],{taps:count,unit:'words',stage:'sentence',answerUnits:[...words]}]);
    }
  });

  it('validates every unique Finnish syllable key and authored segmentation', () => {
    expect(syllables).toHaveLength(236);
    const seen = new Set<string>();
    const playable = finnishTapRounds();
    expect(playable).toHaveLength(syllables.length);
    for (const [i,[word,count,units]] of syllables.entries()) {
      const key=word.normalize('NFC').toLocaleLowerCase('fi');
      expect(seen.has(key),word).toBe(false);
      seen.add(key);
      expect(units.join(''),word).toBe(word);
      expect(units).toHaveLength(count);
      expect(units.every(unit => /[aeiouyäö]/iu.test(unit)),word).toBe(true);
      expect(count).toBeGreaterThanOrEqual(1);
      expect(count).toBeLessThanOrEqual(4);
      expect(playable[i]).toEqual([word,String(count),[],{taps:count,unit:'syllables',stage:'syllables',answerUnits:[...units]}]);
    }
  });

  it('retains all eight two-way vowel/consonant duration contrasts with distinct visual choices', () => {
    const pairs = [
      ['tuli','tuuli'],['kivi','kiivi'],['palo','pallo'],
      ['mato','matto'],['uni','uuni'],['sata','sataa'],
      ['puro','puuro'],['kisa','kissa'],
    ] as const;
    expect(source.quantity).toHaveLength(16);
    const lookup = new Map(source.quantity.map(row => [row.word,row]));
    for (const [shortWord,longWord] of pairs) {
      const short=lookup.get(shortWord),long=lookup.get(longWord);
      expect(short,shortWord).toBeDefined();
      expect(long,longWord).toBeDefined();
      expect(short!.contrastKind).toBe(long!.contrastKind);
      expect(short!.pronunciation).not.toBe(long!.pronunciation);
      for (const [target,opposite] of [[short!,longWord],[long!,shortWord]] as const) {
        expect(target.answer).toBe(target.word);
        expect(target.options).toHaveLength(3);
        expect(new Set(target.options).size).toBe(3);
        expect(target.options).toContain(target.word);
        expect(target.options).toContain(opposite);
        expect(target.context).toContain(target.word);
        expect(Object.keys(target.distractorReasons).sort()).toEqual(target.options.filter(x=>x!==target.word).sort());
        expect(Object.values(target.distractorReasons).every(reason=>reason.trim().length>10)).toBe(true);
        expect(target.options.every(word => Boolean(finnishPictures[word]))).toBe(true);
        expect(new Set(target.options.map(word=>finnishPictures[word].replace(/\uFE0F/g,''))).size).toBe(3);
      }
    }
    expect(finnishQuantityRounds()).toHaveLength(16);
  });

  it('retains the nine Finnish main stages, all 859 task identities and separate listening memory', () => {
    // The existing 16 odd-onset + 14 removal challenges and 9 (not 13)
    // environmental clips account for the +26 change since the old snapshot.
    const stages = {
      listen:9,rhyme:24,sentence:256,syllables:236,
      quantity:16,compounds:24,removePart:14,onset:264,oddOnset:16,
    } as const;
    const direct = (Object.keys(stages) as (keyof typeof stages)[])
      .flatMap(stage=>playableSoundRounds('fi',stage));
    const directIds = [...new Set(direct.map(soundRoundIdentity))].sort();
    expect(direct).toHaveLength(3859);
    expect(directIds).toHaveLength(859);
    for (const mode of ['all','course'] as const) {
      const rounds=playableSoundRounds('fi',mode);
      expect(rounds).toHaveLength(3859);
      expect(rounds).toEqual(direct);
      const deck=createSoundPlayDeck(rounds,mode,()=>0.4);
      expect(deck).toHaveLength(859);
      expect([...new Set(deck.map(soundRoundIdentity))].sort()).toEqual(directIds);
      for (const [stage,count] of Object.entries(stages)) {
        expect(deck.filter(row=>soundRoundStage(row)===stage),stage).toHaveLength(count);
      }
      expect(deck.every(row=>soundRoundStage(row)!=='memory')).toBe(true);
    }
    const memory=playableSoundRounds('fi','memory');
    expect(memory).toHaveLength(5306);
    expect(memory).toEqual((['first','middle','last'] as const)
      .flatMap(stage=>playableSoundRounds('fi',stage)));
    expect(memory.every(row=>soundRoundStage(row)==='memory')).toBe(true);
    const memoryDeck=createSoundPlayDeck(memory,'memory',()=>0.4);
    expect(memoryDeck).toHaveLength(new Set(memory.map(soundRoundIdentity)).size);
    expect(memoryDeck.every(row=>!directIds.includes(soundRoundIdentity(row)))).toBe(true);
  });
});
