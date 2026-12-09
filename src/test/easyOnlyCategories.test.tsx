import {afterEach,describe,it,expect,vi} from 'vitest';
import {cleanup,render,screen,fireEvent} from '@testing-library/react';
import DifficultySettings from '@/components/DifficultySettings';
import {buildCategoryMenu} from '@/content/categoryMenu';
import {exerciseHint} from '@/content/exercises';
import {languageOptions} from '@/content/languages';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {wordLevelLabels} from '@/utils/wordLevels';
import {eligibleWords} from '@/utils/wordSelection';
vi.stubGlobal('ResizeObserver',class { observe(){} unobserve(){} disconnect(){} });
afterEach(cleanup);
const signSourceLanguages = new Set(['sv','en','sr','de','es','zh-Hans','ja','ko','fr']);
describe('categories with only easy words',()=>{
 for(const {code} of languageOptions)it('keeps special categories easy and disables unavailable medium and hard levels: '+code,()=>{
  const groups=buildCategoryMenu(code);
  expect(groups.early.some(o=>o.filter.type==='category'&&o.filter.categoryKey==='Babblarna')).toBe(true);
  expect(groups.signs).toHaveLength(signSourceLanguages.has(code)?2:0);
  if (!signSourceLanguages.has(code)) {
   for (const exerciseType of ['swedish-sign','swedish-fingerspelling']) {
    const entry=publishedCatalog.entries.find(item=>item.language==='sv'&&item.exerciseType===exerciseType)!;
    expect(entry.inputAlphabetId).toBe('sv');
    const localized=exerciseHint(publishedCatalog,entry,code);
    const swedish=exerciseHint(publishedCatalog,entry,'sv');
    expect(localized?.hint).toBeTruthy();
    expect(localized?.vagueHint).toBeTruthy();
    expect(localized?.hint).not.toBe(swedish?.hint);
    expect(localized?.vagueHint).not.toBe(swedish?.vagueHint);
   }
  }
  const special=[...groups.early,...groups.signs];
  for(const o of special){expect(eligibleWords(publishedWords(code),'easy',o.filter).length).toBeGreaterThan(0);expect(eligibleWords(publishedWords(code),'hard',o.filter)).toHaveLength(0);}
  const onDifficultyChange=vi.fn();
  const props={language:code,difficulty:'easy' as const,hasEasyWords:true,hasMediumWords:false,hasHardWords:false,maxWrongGuesses:6,onDifficultyChange,onMaxWrongGuessesChange:vi.fn(),onSuperHardToggle:vi.fn(),isSuperHard:false,showHint:true,onShowHintChange:vi.fn(),hintDifficulty:'easy' as const,onHintDifficultyChange:vi.fn(),toddlerMode:false,onToddlerModeChange:vi.fn(),toddlerInputMode:null,onToddlerInputModeChange:vi.fn()};
  const {rerender}=render(<DifficultySettings {...props}/>);
  fireEvent.click(screen.getByRole('button'));
  const hard=screen.getByRole('button',{name:wordLevelLabels[code].hard});
  expect(hard).toBeDisabled();expect(hard.className).not.toContain('bg-primary');
  expect(screen.getByRole('button',{name:wordLevelLabels[code].medium})).toBeDisabled();
  fireEvent.click(hard);expect(onDifficultyChange).not.toHaveBeenCalled();
  rerender(<DifficultySettings {...props} hasHardWords/>);
  expect(screen.getByRole('button',{name:wordLevelLabels[code].hard})).toBeEnabled();
 },15000);
});
