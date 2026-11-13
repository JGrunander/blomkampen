import { fireEvent, render, screen, cleanup } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Keyboard from '@/components/Keyboard';
import type { Language } from '@/components/LanguageSelector';

vi.mock('@/components/CharacterInput', () => ({ default: () => null }));
vi.mock('@/components/GeographyChoiceIcon', () => ({ default: () => null }));

afterEach(cleanup);

function start(language: Language = 'fr', guessed: string[] = [], disabled = false, letter = 'E') {
  const onGuess = vi.fn();
  render(<Keyboard guessedLetters={new Set(guessed)} correctLetters={new Set()} onGuess={onGuess}
    disabled={disabled} language={language} letterSize={1} rowCount={3}
    onRowCountChange={vi.fn()} userSetRowCount />);
  fireEvent.click(screen.getByRole('button', { name: /ABCD/ }));
  const base = screen.getByRole('button', { name: letter });
  base.focus();
  fireEvent.keyDown(base, { key: 'ArrowDown' });
  return { base, onGuess };
}

describe('keyboard access to accented letters', () => {
  it('focuses the first available accent without guessing the base letter', () => {
    const { onGuess } = start();
    expect(screen.getByRole('button', { name: 'É' })).toHaveFocus();
    expect(onGuess).not.toHaveBeenCalled();
  });

  it('skips an accent already guessed', () => {
    start('fr', ['É']);
    expect(screen.getByRole('button', { name: 'È' })).toHaveFocus();
  });

  it('keeps a close action reachable when all accents are spent', () => {
    start('fr', ['É', 'È', 'Ê', 'Ë']);
    expect(screen.getByRole('button', { name: 'Fermer' })).toHaveFocus();
  });

  it('closes with Escape from an accent and returns focus to its base letter', () => {
    const { base, onGuess } = start();
    const accent = screen.getByRole('button', { name: 'É' });
    accent.focus();
    fireEvent.keyDown(accent, { key: 'Escape' });
    expect(screen.queryByRole('group', { name: 'E' })).not.toBeInTheDocument();
    expect(base).toHaveFocus();
    expect(onGuess).not.toHaveBeenCalled();
  });

  it('selects the exact accent once and returns focus', () => {
    const { base, onGuess } = start();
    const accent = screen.getByRole('button', { name: 'É' });
    accent.focus();
    fireEvent.click(accent);
    expect(onGuess).toHaveBeenCalledExactlyOnceWith('É');
    expect(base).toHaveFocus();
    expect(screen.queryByRole('group', { name: 'E' })).not.toBeInTheDocument();
  });

  it('returns focus after closing using the close button', () => {
    const { base } = start();
    const close = screen.getByRole('button', { name: 'Fermer' });
    close.focus();
    fireEvent.click(close);
    expect(base).toHaveFocus();
  });

  it('uses the same focus behavior for Spanish accents', () => {
    start('es');
    expect(screen.getByRole('button', { name: 'É' })).toHaveFocus();
  });

  it('uses the same focus behavior for German sharp S', () => {
    start('de', [], false, 'S');
    expect(screen.getByRole('button', { name: 'ẞ' })).toHaveFocus();
  });

  it('does not open accents or guess from a disabled keyboard', () => {
    const { onGuess } = start('fr', [], true);
    expect(screen.queryByRole('group', { name: 'E' })).not.toBeInTheDocument();
    expect(onGuess).not.toHaveBeenCalled();
  });

  it('links both openers to the displayed accent group', () => {
    const { base } = start();
    const group = screen.getByRole('group', { name: 'E' });
    expect(base).toHaveAttribute('aria-controls', group.id);
    expect(screen.getByRole('button', { name: 'E · ÉÈÊË' })).toHaveAttribute('aria-controls', group.id);
    expect(base).toHaveAttribute('aria-expanded', 'true');
  });

  it('can re-enter an already open group using ArrowDown', () => {
    const { base } = start();
    base.focus();
    fireEvent.keyDown(base, { key: 'ArrowDown' });
    expect(screen.getByRole('button', { name: 'É' })).toHaveFocus();
  });

  it('preserves clicking the base letter without opening accents', () => {
    const { base, onGuess } = start();
    fireEvent.keyDown(screen.getByRole('button', { name: 'É' }), { key: 'Escape' });
    fireEvent.click(base);
    expect(onGuess).toHaveBeenCalledExactlyOnceWith('E');
    expect(screen.queryByRole('group', { name: 'E' })).not.toBeInTheDocument();
  });
});
