import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, cleanup } from '@testing-library/react';
import GameStartChoice, { START_CHOICE_KEY } from '../components/GameStartChoice';

beforeEach(() => { cleanup(); sessionStorage.clear(); localStorage.clear(); });
function mount(language: Parameters<typeof GameStartChoice>[0]['language'] = 'sv') {
  const onChoose = vi.fn(); const onOpenChange = vi.fn();
  render(<GameStartChoice language={language} onChoose={onChoose} onOpenChange={onOpenChange} />);
  return { onChoose, onOpenChange };
}
it('allows either game without requiring an age answer', () => {
  const { onChoose } = mount();
  expect(screen.getByRole('dialog').textContent).toContain('Hur gammal är du?');
  fireEvent.click(screen.getByRole('button', { name: /Blomkampen Lätt/ }));
  expect(onChoose).toHaveBeenCalledWith('word');
  expect(screen.queryByRole('dialog')).toBeNull();
});
it('suggests Bornholmslek for younger children without restricting the other choice', () => {
  const { onChoose } = mount();
  fireEvent.click(screen.getByRole('button', { name: 'Under 7 år' }));
  expect(screen.getByRole('button', { name: /Bornholmslek/ }).getAttribute('data-recommended')).toBe('true');
  fireEvent.click(screen.getByRole('button', { name: /Blomkampen Lätt/ }));
  expect(onChoose).toHaveBeenCalledWith('word');
});
it('suggests the easy word game for older children while allowing sound games', () => {
  const { onChoose } = mount();
  fireEvent.click(screen.getByRole('button', { name: '7 år eller äldre' }));
  expect(screen.getByRole('button', { name: /Blomkampen Lätt/ }).getAttribute('data-recommended')).toBe('true');
  fireEvent.click(screen.getByRole('button', { name: /Bornholmslek/ }));
  expect(onChoose).toHaveBeenCalledWith('sound');
});
it('remembers the selected game in the tab, without storing the age', () => {
  mount(); fireEvent.click(screen.getByRole('button', { name: 'Under 7 år' }));
  fireEvent.click(screen.getByRole('button', { name: /Bornholmslek/ }));
  expect(sessionStorage.getItem(START_CHOICE_KEY)).toBe('sound');
  expect(sessionStorage.length).toBe(1); expect(localStorage.length).toBe(0);
});
it('only keeps the game on the device when remember is explicitly selected', () => {
  mount(); fireEvent.click(screen.getByRole('checkbox'));
  fireEvent.click(screen.getByRole('button', { name: /Blomkampen Lätt/ }));
  expect(localStorage.getItem(START_CHOICE_KEY)).toBe('word');
  expect(localStorage.length).toBe(1);
});
it('restores a returning player once, without resetting each round', () => {
  sessionStorage.setItem(START_CHOICE_KEY, 'sound');
  const onChoose=vi.fn(), onOpenChange=vi.fn();
  const { rerender } = render(<GameStartChoice language="sv" onChoose={onChoose} onOpenChange={onOpenChange} />);
  expect(onChoose).toHaveBeenCalledOnce(); expect(onChoose).toHaveBeenCalledWith('sound');
  rerender(<GameStartChoice language="sv" onChoose={onChoose} onOpenChange={onOpenChange} />);
  expect(onChoose).toHaveBeenCalledOnce(); expect(screen.queryByRole('dialog')).toBeNull();
});
describe('localized start choices', () => {
  it.each(['sv','en','fi','nb','da','es','fr','de','sr','zh-Hans','ja','ko'] as const)('offers both playable choices in %s', language => {
    mount(language);
    const dialog=screen.getByRole('dialog'); expect(dialog.getAttribute('lang')).toBe(language);
    const cards=dialog.querySelectorAll('[data-start-game]'); expect(cards.length).toBe(2);
    expect(cards[0].textContent?.trim().length).toBeGreaterThan(4);
    fireEvent.click(cards[0]); expect(sessionStorage.getItem(START_CHOICE_KEY)).toBe('sound');
  });
});
