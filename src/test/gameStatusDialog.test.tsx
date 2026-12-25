import { act, cleanup, fireEvent, render, screen, within, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import GameStatus from '@/components/GameStatus';
import { speakText } from '@/utils/speechHelper';

vi.mock('@/hooks/useGameSounds', () => ({ useGameSounds: () => ({ playWinSound: vi.fn(), playLoseSound: vi.fn(), resetSoundState: vi.fn() }) }));
vi.mock('@/utils/speechHelper', () => ({ speakText: vi.fn(() => Promise.resolve()), cancelSpeech: vi.fn() }));
vi.mock('@/components/Confetti', () => ({ default: () => null }));
afterEach(cleanup);
beforeEach(() => vi.clearAllMocks());
const status = (won = true, next = vi.fn()) => <GameStatus gameWon={won} gameLost={!won} word="SOL" onNewGame={next} />;

describe('round result dialog', () => {
  it.each([true, false])('exposes a named modal dialog on win=%s', won => {
    render(status(won));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAccessibleName();
    expect(dialog).toHaveAccessibleDescription(/Ordet var:.*SOL/);
  });

  it.each([['sv', /^Bokstaven var:.*O$/], ['en', /^The letter was:.*O$/], ['da', /^Bogstavet var:.*O$/]] as const)('calls a letter answer a letter in %s', (language, description) => {
    render(<GameStatus gameWon={false} gameLost word="O" isLetter language={language} onNewGame={vi.fn()} />);
    expect(screen.getByRole('dialog')).toHaveAccessibleDescription(description);
  });

  it('focuses the next-round action when the result opens', () => {
    render(status());
    expect(screen.getByRole('button', { name: 'Nästa' })).toHaveFocus();
  });

  it('keeps programmatic focus from reaching background controls', () => {
    render(<><button>Bakgrund</button>{status()}</>);
    const background = screen.getByText('Bakgrund');
    act(() => background.focus());
    expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement);
  });

  it('loops Tab at the last dialog button and Shift+Tab at the first', () => {
    render(status());
    const dialog = screen.getByRole('dialog');
    const buttons = within(dialog).getAllByRole('button');
    const first = buttons[0], last = buttons[buttons.length - 1];
    act(() => last.focus());
    fireEvent.keyDown(last, { key: 'Tab' });
    expect(first).toHaveFocus();
    fireEvent.keyDown(first, { key: 'Tab', shiftKey: true });
    expect(last).toHaveFocus();
  });

  it('does not dismiss the mandatory result or start a round with Escape', () => {
    const next = vi.fn(); render(status(true, next));
    fireEvent.keyDown(screen.getByRole('button', { name: 'Nästa' }), { key: 'Escape' });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(next).not.toHaveBeenCalled();
  });

  it('starts the next round exactly once via the existing action', () => {
    const next = vi.fn(); render(status(true, next));
    fireEvent.click(screen.getByRole('button', { name: 'Nästa' }));
    expect(next).toHaveBeenCalledOnce();
  });

  it('does not show a dialog while a round is active', () => {
    render(<GameStatus gameWon={false} gameLost={false} word="SOL" onNewGame={vi.fn()} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('returns focus to the original game control after starting another round', async () => {
    function Round() {
      const [finished, setFinished] = useState(false);
      return <><button onClick={() => setFinished(true)}>Spelkontroll</button>
        <GameStatus gameWon={finished} gameLost={false} word="SOL" onNewGame={() => setFinished(false)} /></>;
    }
    render(<Round />);
    const control = screen.getByRole('button', { name: 'Spelkontroll' });
    control.focus(); fireEvent.click(control);
    fireEvent.click(screen.getByRole('button', { name: 'Nästa' }));
    await waitFor(() => expect(control).toHaveFocus());
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('portals the modal outside the scaled game container', () => {
    const { container } = render(<div style={{ transform: 'scale(0.9)' }}>{status()}</div>);
    expect(container).not.toContainElement(screen.getByRole('dialog'));
    expect(document.body).toContainElement(screen.getByRole('dialog'));
  });

  it('keeps answer speech language independent of the interface', () => {
    render(<GameStatus gameWon gameLost={false} word="SUN" language="sv" speechLanguage="en" onNewGame={vi.fn()} />);
    expect(screen.getByRole('dialog')).toHaveAttribute('lang', 'sv');
    expect(screen.getByText('SUN')).toHaveAttribute('lang', 'en');
    fireEvent.click(screen.getByRole('button', { name: 'Läs upp igen' }));
    expect(speakText).toHaveBeenCalledExactlyOnceWith('SUN', 'en', { rate: 0.8, pitch: 1, volume: 1 });
  });
});
