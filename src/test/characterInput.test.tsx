import {render,screen,fireEvent,cleanup,within} from '@testing-library/react';
import {afterEach,describe,it,expect,vi} from 'vitest';
import CharacterInput,{scriptKeys} from '@/components/CharacterInput';
afterEach(cleanup);
describe('script keyboard controls',()=>{
 for(const language of ['ko','zh-Hans','ja'] as const)it('changes rows and input mode in '+language,()=>{
 const alpha=scriptKeys(language,'alphabetical'),keys=scriptKeys(language,'keyboard');expect(keys).not.toEqual(alpha);expect([...keys].sort()).toEqual([...alpha].sort());
 const props={language,onGuess:vi.fn(),disabled:false,guessedLetters:new Set<string>(),correctLetters:new Set<string>(),letterSize:1};
 const {rerender}=render(<CharacterInput {...props} rowCount={3}/>);
 const rows=screen.getByTestId('character-rows');expect(screen.getAllByTestId('character-row')).toHaveLength(3);
 rerender(<CharacterInput {...props} rowCount={6}/>);
 expect(screen.getAllByTestId('character-row')).toHaveLength(6);expect(rows.dataset.rows).toBe('6');
 fireEvent.click(screen.getByRole('button',{name:/↔/}));expect(screen.getByTestId('script-keyboard')).toBeVisible();expect(screen.queryByTestId('character-rows')).toBeNull();expect(screen.queryByRole('textbox')).toBeNull();
 fireEvent.click(screen.getByRole('button',{name:/↔/}));const restoredRows=screen.getByTestId('character-rows');expect(restoredRows).toBeVisible();
 const key=restoredRows.querySelector('button')!;fireEvent.click(key);expect(props.onGuess).toHaveBeenCalledWith(key.textContent);
 });
 it('reaches every Chinese key across pages and retains guesses after navigation',()=>{
  const keys = scriptKeys('zh-Hans', 'alphabetical');
  const props = {language:'zh-Hans' as const,onGuess:vi.fn(),disabled:false,guessedLetters:new Set([keys[0]]),correctLetters:new Set([keys[0]]),letterSize:1,rowCount:4};
  render(<CharacterInput {...props}/>);
  const navigation = within(screen.getByTestId('character-pages'));
  const seen: string[] = [];

  do {
   const visibleKeys = screen.getByTestId('character-rows').querySelectorAll('button');
   seen.push(...Array.from(visibleKeys, key => key.textContent!));
   const next = navigation.getByRole('button', {name:'下一组字'});
   if (next.hasAttribute('disabled')) break;
   fireEvent.click(next);
  } while (true);

  expect(seen).toEqual(keys);
  while (true) {
   const previous = navigation.getByRole('button', {name:'上一组字'});
   if (previous.hasAttribute('disabled')) break;
   fireEvent.click(previous);
  }
  expect(screen.getByRole('button', {name:keys[0]})).toBeDisabled();
 });
});
