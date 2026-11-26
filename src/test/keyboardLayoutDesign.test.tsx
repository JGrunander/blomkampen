import {cleanup, fireEvent, render, screen} from '@testing-library/react';
import {afterEach,describe,expect,it,vi} from 'vitest';
import Keyboard from '@/components/Keyboard';
import {languageOptions} from '@/content/languages';

afterEach(cleanup);

describe('compact keyboard layout selector',()=>{
  for(const locale of languageOptions){
    it(`selects either layout without guessing in ${locale.code}`,()=>{
      const guess=vi.fn();
      const {container}=render(
        <Keyboard language={locale.code} letterSize={1} rowCount={3}
          guessedLetters={new Set()} correctLetters={new Set()}
          onGuess={guess} disabled={false} onRowCountChange={()=>{}}
          userSetRowCount/>
      );
      const abc = container.querySelector<HTMLButtonElement>('.keyboard-layout-switch__abc')!;
      const keyboard = container.querySelector<HTMLButtonElement>('.keyboard-layout-switch__keyboard')!;
      expect(abc).toHaveAttribute('aria-pressed','true');
      expect(keyboard).toHaveAttribute('aria-pressed','false');
      fireEvent.click(keyboard);
      expect(keyboard).toHaveAttribute('aria-pressed','true');
      expect(abc).toHaveAttribute('aria-pressed','false');
      fireEvent.click(keyboard);
      expect(keyboard).toHaveAttribute('aria-pressed','true');
      fireEvent.click(abc);
      expect(abc).toHaveAttribute('aria-pressed','true');
      expect(guess).not.toHaveBeenCalled();
    });
  }
  it('retains both accessible labels',()=>{
    render(<Keyboard language="sv" letterSize={1} rowCount={3}
      guessedLetters={new Set()} correctLetters={new Set()}
      onGuess={()=>{}} disabled={false} onRowCountChange={()=>{}}
      userSetRowCount/>);
    expect(screen.getByRole('button',{name:'ABCD'})).toBeVisible();
    expect(screen.getByRole('button',{name:'Tangentbord'})).toBeVisible();
  });
});
