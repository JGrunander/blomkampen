import {englishPictureContrastKey} from "./englishPictureContrast";
import {objectSoundRounds} from "./objectSoundPlay";
import {additionalEnglishSentences, additionalEnglishSyllables} from "./englishListeningExpansion20261112";
import source from './englishListeningPath.json';
import {englishPictures} from './englishSoundPlay';
import type {SoundPlayRound} from './swedishSoundPlayWords';

export const englishCountSource = source;
export function englishTapRounds(mode: 'sentence' | 'syllables'): SoundPlayRound[] {
  const original = source[mode === 'sentence' ? 'sentences' : 'syllables'];
  const additional = mode === 'sentence' ? additionalEnglishSentences : additionalEnglishSyllables;
  // One exercise identity per spoken sentence/word. Do not inflate the bank with
  // duplicated picture positions or translate Swedish syllable facit.
  const seen = new Set(original.map(([text]) => String(text).toLowerCase()));
  const fresh = additional.filter(([text]) => {
    const key = text.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return [...original, ...fresh].map(([text, count]) =>
    [String(text) + '.', String(count), [], {taps: Number(count), unit: mode === 'sentence' ? 'words' : 'syllables', stage: mode}]);
}

export function englishGuidedRounds(mode: 'listen' | 'compounds' | 'ending'): SoundPlayRound[] {
  // The historical JSON examples still include excluded rain/ticking sounds.
  // Route every public listening entry point through the same approved-source filter.
  if (mode === 'listen') return objectSoundRounds('en');
  const rows = mode === 'compounds' ? source.compounds.map(row => ({
    question: `What word do you get when you put ${row.parts.join(' and ')} together?`,
    answer: row.answer, distractors: row.distractors,
  })) : source.ending.map(row => ({
    question: `Which word ends with the same sound as ${row.cue}?`,
    answer: row.answer, distractors: row.distractors.map(item => item.word),
  }));
  const make = (row: typeof rows[number], others: string[], i: number): SoundPlayRound => {
    const choices = [...others]; choices.splice(i % 3, 0, row.answer);
    return [row.question, row.answer, choices, {stage: mode}];
  };
  const rounds = rows.map((row, i) => make(row, row.distractors, i));
  const key = ([q, a, options]: SoundPlayRound) => JSON.stringify([q, a, [...options].sort()]);
  const seen = new Set(rounds.map(key));
  const pool = source.contrastPool;
  const finals: Record<string, string> = source.finalSounds;
  for (let gap = 1; gap < pool.length; gap++) {
    for (let step = 0; step < pool.length; step++) {
      for (const [i, row] of rows.entries()) {
        const left = (step + i * 7) % pool.length;
        const others = [pool[left], pool[(left + gap) % pool.length]];
        if (mode === 'ending' && others.some(word => finals[word] === finals[row.answer])) continue;
        // A compound answer must not compete with another name for that picture.
        if (others.includes(row.answer)) continue;
        const images = [row.answer, ...others].map(word => englishPictures[word] ? englishPictureContrastKey(word) : undefined);
        if (images.some(image => !image) || new Set(images).size !== 3) continue;
        const round = make(row, others, rounds.length);
        if (seen.has(key(round))) continue;
        seen.add(key(round)); rounds.push(round);
        if (rounds.length === rows.length + 1000) return rounds;
      }
    }
  }
  throw new Error('Insufficient English variants: ' + mode);
}
