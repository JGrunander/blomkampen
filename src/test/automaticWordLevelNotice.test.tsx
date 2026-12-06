import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AutomaticWordLevelNotice, { automaticWordLevelMessage } from '@/components/AutomaticWordLevelNotice';
import type { ContentLanguage } from '@/content/validation';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('automatic word-level notice', () => {
  it('uses the selected word language and the localized level and category names', () => {
    expect(automaticWordLevelMessage('sv', ['Medel'], ['pronomen']))
      .toBe('Svårighetsnivå Medel blev aktiverad genom valet av pronomen.');
    expect(automaticWordLevelMessage('de', ['Mittel'], ['Pronomen']))
      .toBe('Durch die Auswahl Pronomen wurde die Schwierigkeitsstufe Mittel aktiviert.');
    expect(automaticWordLevelMessage('zh-Hans', ['中等'], ['代词']))
      .toBe('选择代词后，已启用中等难度。');
  });

  it.each<ContentLanguage>(['sv', 'en', 'sr', 'de', 'es', 'zh-Hans', 'ja', 'ko', 'fr', 'fi', 'nb', 'da'])(
    'has a non-empty localized message for %s',
    language => {
      expect(automaticWordLevelMessage(language, ['LEVEL'], ['CATEGORY']))
        .toContain('LEVEL');
    },
  );

  it('waits to start dismissal until a covering category explanation has closed', () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const { rerender } = render(
      <AutomaticWordLevelNotice
        language="sv"
        levels={['Medel']}
        selections={['pronomen']}
        onClose={onClose}
        suspended
      />,
    );

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    fireEvent.pointerDown(document.body);
    act(() => vi.advanceTimersByTime(10000));
    expect(onClose).not.toHaveBeenCalled();

    rerender(
      <AutomaticWordLevelNotice
        language="sv"
        levels={['Medel']}
        selections={['pronomen']}
        onClose={onClose}
      />,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Svårighetsnivå Medel');
    act(() => vi.advanceTimersByTime(9999));
    expect(onClose).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('closes after ten seconds without moving focus', () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    render(<AutomaticWordLevelNotice language="sv" levels={['Medel']} selections={['pronomen']} onClose={onClose} />);
    expect(screen.getByRole('status')).toHaveTextContent('Svårighetsnivå Medel');
    act(() => vi.advanceTimersByTime(9999));
    expect(onClose).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('closes with the localized close button or a pointer press outside', () => {
    const onClose = vi.fn();
    render(<AutomaticWordLevelNotice language="sv" levels={['Medel']} selections={['pronomen']} onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: 'Stäng meddelandet' }));
    expect(onClose).toHaveBeenCalledOnce();

    onClose.mockClear();
    fireEvent.pointerDown(document.body);
    expect(onClose).toHaveBeenCalledOnce();
  });
});
