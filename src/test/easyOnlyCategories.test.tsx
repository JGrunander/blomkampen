import {afterEach,describe,it,expect,vi} from 'vitest';
import {cleanup,render,screen,fireEvent} from '@testing-library/react';
import DifficultySettings from '@/components/DifficultySettings';
import {buildCategoryMenu} from '@/content/categoryMenu';
import {languageOptions} from '@/content/languages';
import {publishedWords} from '@/content/runtime';
import {eligibleWords} from '@/utils/wordSelection';
vi.stubGlobal('ResizeObserver',class { observe(){} unobserve(){} disconnect(){} });
afterEach(cleanup);
describe('categories with only easy words',()=>{
 for(const {code} of languageOptions)it('keeps special categories easy and explains unavailable hard words: '+code,()=>{
  const groups=buildCategoryMenu(code);
  expect(groups.early.some(o=>o.filter.type==='category'&&o.filter.categoryKey==='Babblarna')).toBe(true);
  expect(groups.signs).toHaveLength(2);
  const special=[...groups.early,...groups.signs];
  for(const o of special){expect(eligibleWords(publishedWords(code),'easy',o.filter).length).toBeGreaterThan(0);expect(eligibleWords(publishedWords(code),'hard',o.filter)).toHaveLength(0);}
  const onDifficultyChange=vi.fn();
  const props={language:code,difficulty:'easy' as const,hasEasyWords:true,hasHardWords:false,maxWrongGuesses:6,onDifficultyChange,onMaxWrongGuessesChange:vi.fn(),onSuperHardToggle:vi.fn(),isSuperHard:false,showHint:true,onShowHintChange:vi.fn(),hintDifficulty:'easy' as const,onHintDifficultyChange:vi.fn(),toddlerMode:false,onToddlerModeChange:vi.fn(),toddlerInputMode:null,onToddlerInputModeChange:vi.fn()};
  const {rerender}=render(<DifficultySettings {...props}/>);
  fireEvent.click(screen.getByRole('button'));
  const hard=screen.getByRole('button',{name:/🔥/});
  expect(hard).toBeDisabled();expect(hard.className).not.toContain('bg-primary');
  expect(screen.getByRole('status').textContent!.length).toBeGreaterThan(15);
  fireEvent.click(hard);expect(onDifficultyChange).not.toHaveBeenCalled();
  rerender(<DifficultySettings {...props} hasHardWords/>);
  expect(screen.getByRole('button',{name:/🔥/})).toBeEnabled();
  expect(screen.queryByRole('status')).toBeNull();
 });
});
