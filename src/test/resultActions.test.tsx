import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import GameStatus from '@/components/GameStatus';
import type { ContentLanguage } from '@/content/validation';

vi.mock('@/hooks/useGameSounds', () => ({ useGameSounds: () => ({ playWinSound: vi.fn(), playLoseSound: vi.fn(), resetSoundState: vi.fn() }) }));
vi.mock('@/utils/speechHelper', () => ({ speakText: vi.fn(() => Promise.resolve()), cancelSpeech: vi.fn() }));
vi.mock('@/components/Confetti', () => ({ default: () => null }));
afterEach(cleanup);
const labels: [ContentLanguage, string][] = [
  ['sv', 'Nästa'], ['en', 'New word'], ['sr', 'Нова реч'], ['fr', 'Nouveau mot'],
  ['de', 'Neues Wort'], ['es', 'Nueva palabra'], ['zh-Hans', '新词'], ['ja', '新しい単語'],
  ['ko', '새 단어'], ['fi', 'Seuraava sana'], ['nb', 'Nytt ord'], ['da', 'Nyt ord'],
];

describe.each([true, false])('result actions on win=%s', won => {
  it.each(labels)('uses the selected interface language %s for the next action', (language, label) => {
    const next = vi.fn();
    render(<GameStatus gameWon={won} gameLost={!won} language={language} speechLanguage="en" word="SUN" onNewGame={next} />);
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('lang', language);
    expect(screen.getByText('SUN')).toHaveAttribute('lang', 'en');
    const button = within(dialog).getByRole('button', { name: label });
    expect(button).toHaveTextContent(label);
    expect(button).toHaveFocus();
    fireEvent.click(button);
    expect(next).toHaveBeenCalledOnce();
  });
});

it('keeps both result actions still under reduced motion without removing normal hover styles', () => {
  render(<GameStatus gameWon gameLost={false} word="SOL" onNewGame={vi.fn()} />);
  for (const button of within(screen.getByRole('dialog')).getAllByRole('button')) {
    expect(button).toHaveClass('motion-reduce:!transform-none', 'motion-reduce:!transition-none');
    expect(button).toHaveClass('hover:-translate-y-0.5', 'focus-visible:ring-offset-2');
  }
});
