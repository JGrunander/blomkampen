import {render,screen,fireEvent,cleanup} from '@testing-library/react';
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
 fireEvent.click(screen.getByRole('button',{name:/↔/}));expect(rows).toBeVisible();expect(screen.queryByRole('textbox')).toBeNull();
 fireEvent.click(screen.getByRole('button',{name:/↔/}));expect(rows).toBeVisible();
 const key=rows.querySelector('button')!;fireEvent.click(key);expect(props.onGuess).toHaveBeenCalledWith(key.textContent);
 });
});
