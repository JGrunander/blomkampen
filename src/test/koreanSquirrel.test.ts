import {describe,it,expect} from 'vitest';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {scriptKeys} from '@/components/CharacterInput';
import {exerciseHint} from '@/content/exercises';
import {languageOptions} from '@/content/languages';
describe('reviewed Korean tree-squirrel identity',()=>{
 for(const id of ['subject.animal.squirrel.ko','shared.next.0451.ko'])it('keeps spelling, speech, units, controls and support clues aligned: '+id,()=>{
  const e=publishedCatalog.entries.find(e=>e.entryId===id)!;
  expect(e.displayWord).toBe('청설모');expect(e.acceptedAnswers).toEqual(['청설모']);
  expect(e.reading).toBe('청설모');expect(e.answerUnits).toEqual(['청','설','모']);
  expect(e.inputMode).toBe('hangul');expect(e.difficulty).toBe('hard');
  expect(publishedWords('ko').find(w=>w.entryId===id)?.word).toBe('청설모');
  for(const layout of ['alphabetical','keyboard'] as const)for(const c of e.answerUnits!)expect(scriptKeys('ko',layout)).toContain(c);
  for(const {code} of languageOptions)expect(exerciseHint(publishedCatalog,e,code)?.hint.length).toBeGreaterThan(5);
 });
});
