import {clueReplacement} from './readClues';
import {it,expect} from 'vitest';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint,equivalentEntry} from '@/content/exercises';
import {wordLevelDecisions,gameplayWordLevel} from '@/utils/wordLevels';
import source from '../../content/source/norwegian-bokmal-35.json';
it('reuses 30 reviewed Bokmål answers without imposing Swedish compound spelling or adding duplicates',()=>{
 const words=publishedWords('nb');expect(words).toHaveLength(1160);
 for(const row of source.aliases){
  const e=publishedCatalog.entries.find(e=>e.entryId===row.sourceEntryId)!;
  const t=equivalentEntry(publishedCatalog,e,'nb')!;
  expect(t.entryId).toBe(row.targetEntryId);
  expect(t.acceptedAnswers[0]).toBe(row.expectedTargetAnswer);
  const clue=exerciseHint(publishedCatalog,e,'nb')!;
  expect(clue).toEqual({hint:t.hint,vagueHint:t.vagueHint});
  const w=words.find(w=>w.entryId===t.entryId)!;
  expect(gameplayWordLevel(w,'nb')).toBe(wordLevelDecisions.nb[t.entryId].level);
  expect(words.filter(w=>w.word===row.expectedTargetAnswer)).toHaveLength(1);
 }
});
it('keeps foreign song answers and contexts while adding grammatical Bokmål support',()=>{
 expect(source.lyricClues).toHaveLength(40);
 for(const row of source.lyricClues){
  const e=publishedCatalog.entries.find(e=>e.entryId===row.entryId)!;
  expect(e.acceptedAnswers[0]).toBe(row.expectedAnswer);
  expect(e.exerciseType).toBe('nursery-lyric');
  expect(e.lyricPrompt).toContain('＿');
  expect(exerciseHint(publishedCatalog,e,'nb')).toEqual({hint:row.hint,vagueHint:row.vagueHint});
  expect(row.hint).not.toBe(row.vagueHint);
 }
 const street=source.lyricClues.find(e=>e.expectedAnswer==='УЛИЦЕ')!;
 expect(street.hint).toContain('genitiv entall');
 expect(street.vagueHint).toContain('ikke over flere gater');
 expect(source.lyricClues.find(e=>e.expectedAnswer==='ШУМОМ')!.hint).toContain('instrumental entall');
});

import tense from '../../content/source/norwegian-bokmal-36.json';
it('preserves the Swedish tense and original gap while providing Bokmål support',()=>{
 expect(tense.rows).toHaveLength(20);
 for(const row of tense.rows){
  const e=publishedCatalog.entries.find(e=>e.entryId===row.entryId)!;
  expect(e.language).toBe('sv');expect(e.acceptedAnswers[0]).toBe(row.expectedAnswer);
  expect((clueReplacement(e.entryId,'vagueHint')?.previous??e.vagueHint)?.endsWith(row.sourcePrompt)).toBe(true);
  const pair=exerciseHint(publishedCatalog,e,'nb')!;
  expect(pair).toEqual({hint:row.hint,vagueHint:row.vagueHint});
  expect(pair.hint).toContain('svensk '+row.form);
  expect(pair.vagueHint).toContain(row.sourcePrompt);
 }
});
