import sentence from './soundPlay/fi-sentence-reviewed.json';
import syllables from './soundPlay/fi-syllables-reviewed.json';
import type {SoundPlayRound} from './swedishSoundPlayWords';

type Mode = 'sentence' | 'syllables';
export function appendReviewedFinnishCounts(existing: SoundPlayRound[], mode: Mode): SoundPlayRound[] {
  const key = (s: string) => s.normalize('NFC').trim().replace(/\.$/u, '').toLocaleLowerCase('fi');
  const prompts = new Set(existing.map(r => key(r[0])));
  const ids = new Set(existing.flatMap(r => r[3]?.oralTaskId ? [r[3].oralTaskId] : []));
  const result = [...existing];
  for (const row of mode === 'sentence' ? sentence : syllables) {
    if (ids.has(row.id) || prompts.has(key(row.spokenPrompt)) ||
        row.answerUnits.length !== row.answer ||
        row.answerUnits.join(mode === 'sentence' ? ' ' : '') !== row.spokenPrompt) {
      throw new Error('Invalid or overlapping reviewed Finnish count task: ' + row.id);
    }
    ids.add(row.id);
    prompts.add(key(row.spokenPrompt));
    result.push([row.spokenPrompt + (mode === 'sentence' ? '.' : ''), String(row.answer), [], {
      taps: row.answer, unit: mode === 'sentence' ? 'words' : 'syllables',
      stage: mode, spokenSegments: [...row.answerUnits], oralTaskId: row.id,
    }]);
  }
  return result;
}
