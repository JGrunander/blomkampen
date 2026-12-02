import React, { useState } from 'react';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import DifficultySettings from '@/components/DifficultySettings';
import type { WordLevelSelection } from '@/utils/wordLevels';

afterEach(cleanup);
beforeAll(()=>vi.stubGlobal('ResizeObserver',class { observe(){} unobserve(){} disconnect(){} }));
afterAll(()=>vi.unstubAllGlobals());
const noop=()=>{};
function Controls({ hasHardWords = true, wordLevelDisabled = false } = {}){
 const [difficulty,setDifficulty]=useState<WordLevelSelection>('easy');
 return <DifficultySettings difficulty={difficulty} onDifficultyChange={setDifficulty}
  maxWrongGuesses={6} onMaxWrongGuessesChange={noop} onSuperHardToggle={noop}
  isSuperHard={false} hasHardWords={hasHardWords} wordLevelDisabled={wordLevelDisabled}
  showHint hintDifficulty="easy" onShowHintChange={noop}
  onHintDifficultyChange={noop} language="sv" toddlerMode={false}
  onToddlerModeChange={noop} toddlerInputMode={null} onToddlerInputModeChange={noop}/>;
}
describe('word level buttons',()=>{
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

 it('explains how to get hard words when the selected category has none',()=>{
  render(<Controls hasHardWords={false}/>);
  fireEvent.click(screen.getByRole('button'));
  expect(screen.getByRole<HTMLButtonElement>('button',{name:'Svår'}).disabled).toBe(true);
  expect(screen.getByRole<HTMLButtonElement>('button',{name:'Lätt'}).disabled).toBe(false);
  const advice=screen.getByRole('status');
  expect(advice.textContent).toBe('Byt eller utöka kategorierna för att kunna få svåra ord.');
  expect(screen.getByRole('group',{name:'Anpassa ordsvårighet'}).getAttribute('aria-describedby')).toBe(advice.id);
 });

 it('explains category-owned levels even if that category contains hard words',()=>{
  render(<Controls wordLevelDisabled/>);
  fireEvent.click(screen.getByRole('button'));
  expect(screen.getByRole<HTMLButtonElement>('button',{name:'Svår'}).disabled).toBe(true);
  expect(screen.getByRole<HTMLButtonElement>('button',{name:'Lätt'}).disabled).toBe(true);
  expect(screen.getByRole('status').textContent).toBe('Den här kategorin har fasta nivåer. Välj Alla ord för att ändra ordsvårighet.');
 });
});
