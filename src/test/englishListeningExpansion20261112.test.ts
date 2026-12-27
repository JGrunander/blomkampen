import { englishGrowth } from "./englishAdditionsGrowth";
import {describe, expect, it} from 'vitest';
import {additionalEnglishSentences, additionalEnglishSyllables} from '@/content/englishListeningExpansion20261112';
import {englishCountSource, englishTapRounds} from '@/content/englishListeningPath';
import {playableSoundRounds} from '@/content/playableSoundRounds';
import {createSoundPlayDeck, soundRoundIdentity, soundRoundStage} from '@/content/soundRoundQueue';

describe('English sound-play oral expansion, separate from Swedish and the picture bank', () => {
  it('adds 60 new spoken sentences with explicit word-boundary facit', () => {
    expect(additionalEnglishSentences).toHaveLength(60);
    const seen = new Set(englishCountSource.sentences.map(([text]) => String(text).toLowerCase()));
    for (const [sentence, count, spokenWords] of additionalEnglishSentences) {
      expect(seen.has(sentence.toLowerCase()), sentence).toBe(false);
      seen.add(sentence.toLowerCase());
      expect(spokenWords.length).toBe(count);
      expect(spokenWords.join(' ')).toBe(sentence);
      expect(sentence.trim().split(/\s+/u)).toHaveLength(count);
      expect(sentence).not.toMatch(/['’-]/u); // no contracted or hyphenated boundary ambiguity
    }
    expect(englishTapRounds('sentence')).toHaveLength(132);
  });

  it('adds 60 unique English syllable words with their own authored spoken units', () => {
    expect(additionalEnglishSyllables).toHaveLength(60);
    const seen = new Set(englishCountSource.syllables.map(([text]) => String(text).toLowerCase()));
    for (const [word, count, spokenSyllables] of additionalEnglishSyllables) {
      expect(seen.has(word.toLowerCase()), word).toBe(false);
      seen.add(word.toLowerCase());
      expect(spokenSyllables.length).toBe(count);
      expect(spokenSyllables.join('')).toBe(word);
      expect(count).toBeGreaterThanOrEqual(1);
      expect(count).toBeLessThanOrEqual(4);
    }
    for (const excluded of ['fire','flower','family','chocolate','camera']) {
      expect(additionalEnglishSyllables.some(([word]) => word === excluded)).toBe(false);
    }
    expect(englishTapRounds('syllables')).toHaveLength(140);
  });

  it('makes the new English questions playable in counting, mixed and step-by-step modes', () => {
    const modes = [
      ['sentence', additionalEnglishSentences, 'words'],
      ['syllables', additionalEnglishSyllables, 'syllables'],
    ] as const;
    const mixed = playableSoundRounds('en','all');
    const course = playableSoundRounds('en','course');
    expect(createSoundPlayDeck(mixed,'all',()=>0)).toHaveLength(2126 + englishGrowth);
    expect(createSoundPlayDeck(course,'course',()=>0)).toHaveLength(2126 + englishGrowth);
    for (const [mode, added, unit] of modes) {
      const direct = playableSoundRounds('en',mode);
      expect(new Set(direct.map(soundRoundIdentity)).size).toBe(direct.length);
      for (const [word, count] of added) {
        const key = word + '.';
        const target = direct.find(round => round[0] === key);
        expect(target, word).toBeDefined();
        expect(target?.[1]).toBe(String(count));
        expect(target?.[2]).toEqual([]);
        expect(target?.[3]?.taps).toBe(count);
        expect(target?.[3]?.unit).toBe(unit);
        expect(mixed.some(round => round[0] === key && round[3]?.stage === mode), word).toBe(true);
        expect(course.some(round => round[0] === key && round[3]?.stage === mode), word).toBe(true);
      }
    }
    const ordered = createSoundPlayDeck(course,'course',()=>0.37);
    for (const unit of ['words','syllables']) {
      const counts = ordered.filter(round => round[3]?.unit === unit).map(round => round[3]!.taps!);
      expect(counts).toEqual([...counts].sort((a,b)=>a-b));
    }
    expect(ordered.map(soundRoundStage).filter((s,i,a)=>i===0||s!==a[i-1]))
      .toEqual(['listen','rhyme','sentence','syllables','compounds','removePart','onset','oddOnset','ending']);
  });
  it('keeps spoken count units distinct from written letters and verifies explicit answer metadata', () => {
    for (const [mode, unit] of [['sentence','words'], ['syllables','syllables']] as const) {
      const rounds = englishTapRounds(mode);
      expect(rounds.length).toBeGreaterThan(100);
      for (const round of rounds) {
        expect(round[2]).toEqual([]);
        expect(round[3]?.unit).toBe(unit);
        expect(round[3]?.taps).toBe(Number(round[1]));
        expect(round[3]?.stage).toBe(mode);
      }
    }
  });

});
