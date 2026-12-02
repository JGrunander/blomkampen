import { describe, expect, it } from 'vitest';
import { englishCountSource, englishGuidedRounds } from '@/content/englishListeningPath';
import { playableSoundRounds } from '@/content/playableSoundRounds';
import { soundRoundStage } from '@/content/soundRoundQueue';

// Independent oral anchors: do not infer shell's last sound from the bank under test.
const anchors: Record<string, string> = { shell: 'l', wash: 'ʃ', fish: 'ʃ' };

describe('English final-sound shell correction', () => {
  it('uses the spoken /l/ in shell and the /ʃ/ pair wash–fish without duplicate cue/answer pairs', () => {
    expect(englishCountSource.finalSounds.shell).toBe(anchors.shell);
    expect(englishCountSource.finalSounds.fish).toBe(anchors.fish);
    const rows = englishCountSource.ending;
    expect(rows.filter(row => row.cue === 'wash')).toHaveLength(1);
    expect(rows.find(row => row.cue === 'wash')).toMatchObject({
      answer: 'fish', finalSound: anchors.wash,
    });
    expect(new Set(rows.map(row => JSON.stringify([row.cue, row.answer]))).size).toBe(rows.length);
  });

  it('rejects a second orally correct answer over every generated direct round', () => {
    const rounds = englishGuidedRounds('ending');
    const finals: Record<string, string> = englishCountSource.finalSounds;
    expect(rounds).toHaveLength(englishCountSource.ending.length + 1000);
    expect(rounds.some(round => round[2].includes('shell'))).toBe(true);
    for (const [question, answer, choices] of rounds) {
      const row = englishCountSource.ending.find(item =>
        question === `Which word ends with the same sound as ${item.cue}?` && item.answer === answer);
      expect(row, question).toBeDefined();
      const phoneme = (word: string) => anchors[word] ?? finals[word];
      expect(phoneme(answer), question).toBe(row!.finalSound);
      expect(choices.filter(word => phoneme(word) === row!.finalSound), question).toEqual([answer]);
    }
  });

  it.each(['ending', 'all', 'course'] as const)('uses the corrected exercise in %s', mode => {
    const rounds = playableSoundRounds('en', mode).filter(round => soundRoundStage(round) === 'ending');
    const wash = rounds.filter(round => round[0] === 'Which word ends with the same sound as wash?');
    expect(wash.length).toBeGreaterThan(0);
    expect(wash.every(round => round[1] === 'fish' && round[2].includes('fish'))).toBe(true);
    const finals: Record<string, string> = englishCountSource.finalSounds;
    for (const [, answer, choices] of rounds) {
      if (!choices.includes('shell') || answer === 'shell') continue;
      expect(anchors[answer] ?? finals[answer]).not.toBe(anchors.shell);
    }
  });
});
