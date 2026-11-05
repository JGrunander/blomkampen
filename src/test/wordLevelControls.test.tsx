import React, { useState } from 'react';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import DifficultySettings from '@/components/DifficultySettings';
import type { WordLevelSelection } from '@/utils/wordLevels';

afterEach(cleanup);
beforeAll(()=>vi.stubGlobal('ResizeObserver',class { observe(){} unobserve(){} disconnect(){} }));
afterAll(()=>vi.unstubAllGlobals());
const noop=()=>{};
function Controls(){
 const [difficulty,setDifficulty]=useState<WordLevelSelection>('easy');
 return <DifficultySettings difficulty={difficulty} onDifficultyChange={setDifficulty}
  maxWrongGuesses={6} onMaxWrongGuessesChange={noop} onSuperHardToggle={noop}
  isSuperHard={false} showHint hintDifficulty="easy" onShowHintChange={noop}
  onHintDifficultyChange={noop} language="sv" toddlerMode={false}
  onToddlerModeChange={noop} toddlerInputMode={null} onToddlerInputModeChange={noop}/>;
}
describe('word level buttons',()=>{
 it('disables missing levels without disabling All or an available level',()=>{
  render(<DifficultySettings difficulty="easy" currentRoundLevel="medium" hasEasyWords={false} hasMediumWords hasHardWords={false}
   onDifficultyChange={noop} maxWrongGuesses={6} onMaxWrongGuessesChange={noop} onSuperHardToggle={noop}
   isSuperHard={false} showHint hintDifficulty="easy" onShowHintChange={noop} onHintDifficultyChange={noop}
   language="sv" toddlerMode={false} onToddlerModeChange={noop} toddlerInputMode={null} onToddlerInputModeChange={noop}/>);
  fireEvent.click(screen.getByRole('button'));
  expect(screen.getByRole('button',{name:'Lätt'}).hasAttribute('disabled')).toBe(true);
  expect(screen.getByRole('button',{name:'Svår'}).hasAttribute('disabled')).toBe(true);
  expect(screen.getByRole('button',{name:'Medel'}).hasAttribute('disabled')).toBe(false);
  expect(screen.getByRole('button',{name:'Alla nivåer'}).hasAttribute('disabled')).toBe(false);
 });
 it('starts easy, combines levels, supports all, and preserves one selection',()=>{
  render(<Controls/>);
  fireEvent.click(screen.getByRole('button'));
  const easy=screen.getByRole('button',{name:'Lätt'});
  const medium=screen.getByRole('button',{name:'Medel'});
  const hard=screen.getByRole('button',{name:'Svår'});
  const all=screen.getByRole('button',{name:'Alla nivåer'});
  expect(easy.getAttribute('aria-pressed')).toBe('true');
  expect(medium.getAttribute('aria-pressed')).toBe('false');
  fireEvent.click(medium);
  expect(easy.getAttribute('aria-pressed')).toBe('true');
  expect(medium.getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(easy);
  expect(easy.getAttribute('aria-pressed')).toBe('false');
  fireEvent.click(medium);
  expect(medium.getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(all);
  for(const button of [easy,medium,hard,all])expect(button.getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(medium);
  expect(easy.getAttribute('aria-pressed')).toBe('true');
  expect(hard.getAttribute('aria-pressed')).toBe('true');
  expect(medium.getAttribute('aria-pressed')).toBe('false');
 });
});
