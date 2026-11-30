import {cleanup, fireEvent, render, screen} from '@testing-library/react';
import {afterEach, describe, expect, it, vi} from 'vitest';
import Keyboard, {type RowCount} from '@/components/Keyboard';
import {ICELANDIC_ORDINARY_ACTIVATION} from '@/content/icelandicOrdinaryActivation';
import frozenWords from '@/content/icelandicOrdinaryStartBankWords.json';
import {isScriptGuess, isWordSolved, normalizeLetter} from '@/utils/letterInput';

afterEach(cleanup);

const alphabet = Array.from(ICELANDIC_ORDINARY_ACTIVATION.alphabet);

function keyLabels() {
  return screen.getAllByTestId('letter-row')
    .flatMap(row => Array.from(row.querySelectorAll('button'), button => button.getAttribute('aria-label')));
}

describe('Icelandic word input', () => {
  const rowCounts: RowCount[] = [3, 4, 5, 6];

  it.each(rowCounts)('provides all 32 alphabetic keys over %i rows', rowCount => {
    render(
      <Keyboard language="sv" wordInputLanguage="is" letterSize={1} rowCount={rowCount}
        guessedLetters={new Set()} correctLetters={new Set()}
        onGuess={vi.fn()} disabled={false} onRowCountChange={vi.fn()} userSetRowCount />
    );
    expect(alphabet).toHaveLength(32);
    expect(screen.getAllByTestId('letter-row')).toHaveLength(rowCount);
    expect(keyLabels()).toEqual(alphabet);
  });

  it('uses the direct Icelandic keys even when the interface language supports different accents', () => {
    const onGuess = vi.fn();
    render(
      <Keyboard language="fr" wordInputLanguage="is" letterSize={1} rowCount={3}
        guessedLetters={new Set(['Í'])} correctLetters={new Set()}
        onGuess={onGuess} disabled={false} onRowCountChange={vi.fn()} userSetRowCount />
    );
    const switchLayout = screen.getByRole('button', { pressed: false });
    fireEvent.click(switchLayout);
    expect(switchLayout).toHaveAttribute('data-keyboard-layout', 'qwerty');
    expect(keyLabels().sort()).toEqual([...alphabet].sort());
    expect(screen.getByRole('button', { name: 'Í' })).toBeDisabled();
    for (const letter of ['I', 'Þ', 'Ð', 'Æ', 'Ö', 'Ý']) {
      fireEvent.click(screen.getByRole('button', { name: letter }));
    }
    expect(onGuess.mock.calls.flat()).toEqual(['I', 'Þ', 'Ð', 'Æ', 'Ö', 'Ý']);
  });

  it('supports every frozen answer with exact normalized keys', () => {
    expect(frozenWords).toHaveLength(424);
    for (const [id, answer] of frozenWords) {
      const letters = Array.from(answer.toLowerCase());
      expect(letters.every(letter => isScriptGuess(letter.normalize('NFD'), 'is')), id).toBe(true);
      expect(isWordSolved(answer, new Set(letters.map(letter => normalizeLetter(letter.normalize('NFD'))))), id).toBe(true);
    }
    for (const letter of ['C', 'Q', 'W', 'Z', 'Å', 'Ä', 'Ü', 'ß', ' ', 'ÞÐ', 'Dead']) {
      expect(isScriptGuess(letter, 'is'), letter).toBe(false);
    }
    expect(isWordSolved('ÞÍN', new Set(['Ð', 'I', 'N']))).toBe(false);
    expect(isWordSolved('ÁR', new Set(['A', 'R']))).toBe(false);
  });
});
