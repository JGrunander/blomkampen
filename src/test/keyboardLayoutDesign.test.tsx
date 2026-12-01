import {cleanup, fireEvent, render, screen, within} from '@testing-library/react';
import {afterEach,describe,expect,it,vi} from 'vitest';
import Keyboard from '@/components/Keyboard';
import {languageOptions} from '@/content/languages';

afterEach(cleanup);
vi.mock('@/hooks/useSystemReducedMotion', () => ({useSystemReducedMotion: () => true}));

const scriptLanguages = ['zh-Hans', 'ko', 'ja'] as const;

describe('approved restrained keyboard layout selector',()=>{
  for(const locale of languageOptions.filter(option => !scriptLanguages.some(code => code === option.code))){
    it(`uses one simple keyboard pictogram and toggles without guessing in ${locale.code}`,()=>{
      const guess=vi.fn();
      const {container}=render(
        <Keyboard language={locale.code} letterSize={1} rowCount={3}
          guessedLetters={new Set()} correctLetters={new Set()}
          onGuess={guess} disabled={false} onRowCountChange={()=>{}}
          userSetRowCount/>
      );
      const toggle=container.querySelector<HTMLButtonElement>('.keyboard-layout-switch')!;
      expect(toggle).not.toBeNull();
      expect(toggle).toHaveAttribute('data-keyboard-layout','alphabetical');
      expect(toggle).toHaveAttribute('aria-pressed','false');
      expect(toggle.querySelector('.keyboard-layout-switch__abc.is-selected')).not.toBeNull();
      expect(toggle.querySelector('.keyboard-layout-switch__keyboard.is-selected')).toBeNull();
      expect(toggle.querySelectorAll('[data-decorative-keycap]')).toHaveLength(0);
      expect(toggle.querySelectorAll('.keyboard-layout-switch__icon')).toHaveLength(1);
      expect(toggle.querySelectorAll('.keyboard-layout-switch__separator')).toHaveLength(1);
      expect(toggle.querySelector('.keyboard-layout-switch__arrows svg')).not.toBeNull();
      fireEvent.click(toggle);
      expect(toggle).toHaveAttribute('data-keyboard-layout','qwerty');
      expect(toggle).toHaveAttribute('aria-pressed','true');
      expect(toggle.querySelector('.keyboard-layout-switch__keyboard.is-selected')).not.toBeNull();
      expect(guess).not.toHaveBeenCalled();
      fireEvent.click(toggle);
      expect(toggle).toHaveAttribute('data-keyboard-layout','alphabetical');
    });
  }
  it.each(scriptLanguages)('switches the dedicated keyboard for %s without guessing', language => {
    const guess = vi.fn();
    render(<Keyboard language={language} letterSize={1} rowCount={3}
      guessedLetters={new Set()} correctLetters={new Set()}
      onGuess={guess} disabled={false} onRowCountChange={() => {}}
      userSetRowCount />);
    const characterInput = screen.getByTestId('character-input');
    const toggle = within(characterInput).getByRole('button', {pressed: false});
    expect(within(characterInput).getByTestId('character-rows')).toBeVisible();
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(within(characterInput).queryByTestId('character-rows')).not.toBeInTheDocument();
    fireEvent.click(toggle);
    expect(within(characterInput).getByTestId('character-rows')).toBeVisible();
    expect(guess).not.toHaveBeenCalled();
  });

  it('retains the accessible switch label',()=>{
    render(<Keyboard language="sv" letterSize={1} rowCount={3}
      guessedLetters={new Set()} correctLetters={new Set()}
      onGuess={()=>{}} disabled={false} onRowCountChange={()=>{}}
      userSetRowCount/>);
    expect(screen.getByRole('button',{name:'ABCD ↔ Tangentbord'})).toBeVisible();
  });
});
