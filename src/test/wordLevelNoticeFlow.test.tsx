import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import HangmanGame from '@/components/HangmanGame';

vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
vi.mock('@/hooks/useLetterSounds', () => ({
  useLetterSounds: () => ({ playCorrectSound: vi.fn(), playWrongSound: vi.fn() }),
}));

afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
  window.history.replaceState({}, '', '/');
});

it('shows the automatic level notice after closing the selected word-class explanation', () => {
  localStorage.setItem('blomkampen.audioIntroSeen', '1');
  window.history.replaceState({}, '', '/?entry=legacy.sv.0000');
  render(<MemoryRouter><HangmanGame forcedLanguage="sv" /></MemoryRouter>);

  fireEvent.click(screen.getByRole('button', { name: 'Spelinställningar' }));
  // The game, selected category and difficulty now have independent controls.
  expect(screen.getByRole('button', { name: 'Blomkampen', exact: true })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Ändra svårighetsgrad: Lätt' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Alla ord', exact: true }));
  fireEvent.click(screen.getByRole('radio', { name: /Välj en eller flera kategorier/ }));
  fireEvent.click(screen.getByRole('button', { name: /^Pronomen/ }));
  fireEvent.click(screen.getByRole('button', { name: /Träna på Pronomen/ }));

  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  expect(screen.getByText('Pronomen', { selector: 'p' })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Stäng' }));
  expect(screen.getByRole('status')).toHaveTextContent(
    'Svårighetsnivå Medel blev aktiverad genom valet av pronomen.',
  );
});
