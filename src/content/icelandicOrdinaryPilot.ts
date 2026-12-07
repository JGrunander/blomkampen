import type {WordData} from '@/data/swedishWords';
import rows from './icelandic-ordinary-pilot.json';

export type IcelandicPilotMode = 'is-sv' | 'sv-is' | 'is-is';
type PilotLanguage = 'is' | 'sv';
type Hint = {hint:string;vagueHint:string};
type PilotRow = {
  entryId:string;
  answer:string;
  swedishId?:string;
  swedishAnswer?:string;
  categoryIds:string[];
  category:string;
  partOfSpeech:string;
  level:'easy'|'medium'|'hard';
  exerciseType:'vocabulary'|'grammar-completion';
  answerFormInstructions?:Partial<Record<PilotLanguage,string>>;
  swedishAnswerClue?:Hint;
  hints:Record<PilotLanguage,Hint>;
};

const bank = rows as PilotRow[];
export const hasIcelandicPilot = bank.length > 0;
export const pilotUsesIcelandicWords = (mode?:IcelandicPilotMode) => mode === 'is-sv' || mode === 'is-is';
export const pilotUsesIcelandicClues = (mode?:IcelandicPilotMode) => mode === 'sv-is' || mode === 'is-is';

export const icelandicPilotRounds = Object.fromEntries(
  (['is-sv', 'sv-is', 'is-is'] as const).map(mode => {
    const rowsForMode = mode === 'sv-is'
      ? bank.filter(row => row.exerciseType === 'vocabulary')
      : bank;
    return [mode, rowsForMode.map((row):WordData => {
    const grammar = row.exerciseType === 'grammar-completion';
    const icelandic = grammar || pilotUsesIcelandicWords(mode);
    const clueLanguage = pilotUsesIcelandicClues(mode) ? 'is' : 'sv';
    const baseClue = mode === 'sv-is' && row.swedishAnswerClue ? row.swedishAnswerClue : row.hints[clueLanguage];
    const instruction = icelandic ? row.answerFormInstructions?.[clueLanguage] : undefined;
    const clue = instruction ? {
      hint: `${baseClue.hint}\n${instruction}`,
      vagueHint: `${baseClue.vagueHint}\n${instruction}`,
    } : baseClue;
    return {
      entryId: icelandic ? row.entryId : row.swedishId!,
      word: icelandic ? row.answer : row.swedishAnswer!,
      categoryIds: row.categoryIds,
      category: row.category,
      ...clue,
      exerciseType: row.exerciseType,
      partOfSpeech: row.partOfSpeech,
      difficulty: row.level === 'hard' ? 'hard' : 'easy',
    };
    })];
  }),
) as Record<IcelandicPilotMode,WordData[]>;
