import { describe, expect, it } from 'vitest';
import { soundMemoryPosition } from '@/content/soundMemoryPosition';
import { shortSoundPrompt } from '@/content/soundPlayAdaptive';
import { questionForSoundRound, replayLabelForSoundRound } from '@/content/soundPlayQuestionCopy';
import type { SoundPlayRound } from '@/content/swedishSoundPlayWords';

describe('two-word and three-word memory prerequisites (not content approval)', () => {
  const fixtures = [
    { language: 'sv', sequence: ['sol', 'fisk'], labels: ['Vilket ord hörde du först?', 'Vilket ord hörde du sist?'], replay: 'Hör orden', distractor: 'bil' },
    { language: 'sv', sequence: ['sol', 'fisk', 'bil'], labels: ['Vilket ord hörde du först?', 'Vilket ord hörde du i mitten?', 'Vilket ord hörde du sist?'], replay: 'Hör orden', distractor: 'hund' },
    { language: 'en', sequence: ['dog', 'drum'], labels: ['Which word did you hear first?', 'Which word did you hear last?'], replay: 'Hear the words', distractor: 'cat' },
    { language: 'en', sequence: ['dog', 'drum', 'cat'], labels: ['Which word did you hear first?', 'Which word did you hear in the middle?', 'Which word did you hear last?'], replay: 'Hear the words', distractor: 'fish' },
  ] as const;

  it('derives position from actual sequence length', () => {
    expect([0,1,2].map(p => soundMemoryPosition(2,p))).toEqual(['first','last',undefined]);
    expect([0,1,2].map(p => soundMemoryPosition(3,p))).toEqual(['first','middle','last']);
    expect(soundMemoryPosition(1,0)).toBeUndefined();
    expect(soundMemoryPosition(4,3)).toBeUndefined();
    expect(soundMemoryPosition(2,undefined)).toBeUndefined();
    expect(soundMemoryPosition(3,-1)).toBeUndefined();
  });

  for (const fixture of fixtures) {
    it(`${fixture.language}: every position in a ${fixture.sequence.length}-word fixture`, () => {
      const sequence = [...fixture.sequence];
      sequence.forEach((answer, position) => {
        const choices = sequence.length === 2 ? [...sequence, fixture.distractor].reverse() : [...sequence].reverse();
        const round: SoundPlayRound = ['Hidden source prompt', answer, choices, {
          stage: 'memory', sequence, position: position as 0 | 1 | 2,
        }];
        expect(questionForSoundRound(fixture.language, round, 'memory')).toBe(fixture.labels[position]);
        expect(replayLabelForSoundRound(fixture.language, round, 'memory')).toBe(fixture.replay);
        expect(shortSoundPrompt(round, fixture.language)).toBe(sequence.join(' … '));
      });
    });
  }

  it('does not replay inconsistent positions, answer mismatches, duplicates or unsupported lengths', () => {
    const invalid: SoundPlayRound[] = [
      ['Hidden', 'fisk', [], { sequence: ['sol','fisk'], position: 2 }],
      ['Hidden', 'sol', [], { sequence: ['sol','sol'], position: 0 }],
      ['Hidden', 'sol', [], { sequence: ['sol','fisk'], position: 1 }],
      ['Hidden', 'sol', [], { sequence: ['sol'], position: 0 }],
      ['Hidden', 'sol', [], { sequence: ['sol','fisk','bil','hund'], position: 0 }],
      ['Hidden', 'sol', [], { sequence: ['sol','fisk'] }],
    ];
    for (const round of invalid) expect(shortSoundPrompt(round, 'sv')).toBeUndefined();
  });

  it('preserves legacy explicit three-position labels without sequence metadata', () => {
    const legacy: SoundPlayRound = ['Hidden', 'sol', [], { stage: 'memory' }];
    expect(questionForSoundRound('sv', legacy, 'last')).toBe('Vilket ord hörde du sist?');
  });
});
