import type {WordData} from '@/data/swedishWords';
import rows from './icelandic-ordinary-pilot.json';

export type IcelandicPilotMode = 'is-sv' | 'sv-is' | 'is-is';
type PilotLanguage = 'is' | 'sv';
type Hint = {hint:string;vagueHint:string};
type PilotRow = {
  entryId:string;
  answer:string;
  swedishId:string;
  swedishAnswer:string;
  categoryIds:string[];
  category:string;
  hints:Record<PilotLanguage,Hint>;
};

const bank = rows as PilotRow[];
export const hasIcelandicPilot = bank.length > 0;
export const pilotUsesIcelandicWords = (mode?:IcelandicPilotMode) => mode === 'is-sv' || mode === 'is-is';
export const pilotUsesIcelandicClues = (mode?:IcelandicPilotMode) => mode === 'sv-is' || mode === 'is-is';

export const icelandicPilotRounds = Object.fromEntries(
  (['is-sv', 'sv-is', 'is-is'] as const).map(mode => [mode, bank.map((row):WordData => {
    const icelandic = pilotUsesIcelandicWords(mode);
    const clue = row.hints[pilotUsesIcelandicClues(mode) ? 'is' : 'sv'];
    return {
      entryId: icelandic ? row.entryId : row.swedishId,
      word: icelandic ? row.answer : row.swedishAnswer,
      categoryIds: row.categoryIds,
      category: row.category,
      ...clue,
      exerciseType: 'vocabulary',
      partOfSpeech: 'noun',
      difficulty: 'easy',
    };
  })]),
) as Record<IcelandicPilotMode,WordData[]>;
