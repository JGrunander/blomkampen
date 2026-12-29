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
it('suggests Språklekar for younger children without restricting the other choice', () => {
  const { onChoose } = mount();
  fireEvent.click(screen.getByRole('button', { name: 'Under 7 år' }));
  expect(screen.getByRole('button', { name: /^Språklekar / }).getAttribute('data-recommended')).toBe('true');
  // Under 7 the other choice is Blomkampen för nybörjare (the owner's decision 29 December 2026).
  // The whole alphabet is still one tap away, under 7 år eller äldre.
  expect(screen.queryByRole('button', { name: /Blomkampen Lätt/ })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: '7 år eller äldre' }));
  fireEvent.click(screen.getByRole('button', { name: /Blomkampen Lätt/ }));
  expect(onChoose).toHaveBeenCalledWith('word');
});
it.each([['sv', 'Under 7 år', /Blomkampen för nybörjare/], ['en', 'Under 7', /Bloombattle for beginners/]] as const)('starts the beginner game under 7 in %s and remembers it', (language, young, name) => {
  const { onChoose } = mount(language);
  fireEvent.click(screen.getByRole('button', { name: young }));
  fireEvent.click(screen.getByRole('button', { name }));
  expect(onChoose).toHaveBeenCalledWith('beginner');
  expect(sessionStorage.getItem(START_CHOICE_KEY)).toBe('beginner');
});
it('keeps the easy word game under 7 in languages without a reviewed beginner game', () => {
  mount('fi');
  fireEvent.click(screen.getByRole('button', { name: 'Alle 7 vuotta' }));
  expect(document.querySelector('[data-start-game="word"]')).toBeTruthy();
});
it('suggests the easy word game for older children while allowing sound games', () => {
  const { onChoose } = mount();
  fireEvent.click(screen.getByRole('button', { name: '7 år eller äldre' }));
  expect(screen.getByRole('button', { name: /Blomkampen Lätt/ }).getAttribute('data-recommended')).toBe('true');
  fireEvent.click(screen.getByRole('button', { name: /^Språklekar / }));
  expect(onChoose).toHaveBeenCalledWith('sound');
});
it('remembers the selected game in the tab, without storing the age', () => {
  mount(); fireEvent.click(screen.getByRole('button', { name: 'Under 7 år' }));
  fireEvent.click(screen.getByRole('button', { name: /^Språklekar / }));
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

describe('the film in the start choice', () => {
  it.each([['sv', 'Se filmen först', 'Visa inte igen på den här enheten'], ['en', 'Watch the film first', 'Don’t show this again on this device']] as const)('plays in the box in %s, and the choice stays open', (language, film, again) => {
    const { onChoose } = mount(language);
    expect(screen.getByRole('checkbox', { name: again })).toBeTruthy();
    expect(document.querySelector('video')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: new RegExp(film) }));
    const video = document.querySelector('video');
    expect(video?.controls).toBe(true); expect(video?.getAttribute('src')).toContain(`sa-fungerar-spelet-${language}.mp4`);
    expect(screen.getByRole('dialog')).toBeTruthy(); expect(onChoose).not.toHaveBeenCalled();
  });
  it.each([['sv', 'För lärare'], ['en', 'For teachers']] as const)('has a film of its own for teachers beside the first one in %s', (language, film) => {
    mount(language);
    expect(document.querySelectorAll('[data-start-film]')).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: new RegExp(film) }));
    expect(document.querySelectorAll('video')).toHaveLength(1);
    expect(document.querySelector('video')?.getAttribute('src')).toContain(`lararfilm-${language}.mp4`);
  });
  it('keeps the separate film window in the other languages', () => {
    mount('fi');
    expect(screen.queryByRole('button', { name: /Watch the film first|Se filmen först/ })).toBeNull();
    expect(screen.getByRole('button', { name: 'See how Blomkampen works' })).toBeTruthy();
  });
});
