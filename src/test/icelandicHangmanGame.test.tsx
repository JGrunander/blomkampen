import {cleanup, fireEvent, render, screen, within} from '@testing-library/react';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {MemoryRouter} from 'react-router-dom';
import HangmanGame from '@/components/HangmanGame';
import {speakText} from '@/utils/speechHelper';
import {bank, levels, review} from './fixtures/icelandicLaunch';

vi.mock('@/hooks/useSystemReducedMotion', () => ({useSystemReducedMotion: () => true}));
vi.mock('@/utils/speechHelper', () => ({speakText: vi.fn(async () => 'spoken'), cancelSpeech: vi.fn()}));

beforeEach(() => {
  window.history.replaceState(null, '', '/?lang=sv&preview=1');
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  });
  vi.mocked(speakText).mockClear();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function mount(launch = {bank, review, levels}) {
  return render(<MemoryRouter><HangmanGame icelandicLaunch={launch} /></MemoryRouter>);
}
function chooseIcelandic(menu: RegExp) {
  fireEvent.click(screen.getByRole('button', {name: menu}));
  fireEvent.click(screen.getByRole('button', {name: 'Íslenska'}));
}

describe('Icelandic launch through the ordinary game', {timeout: 30_000}, () => {
  it('keeps both Icelandic menu options behind the bank and review gate', () => {
    mount({bank, levels, review: {...review, devices: {...review.devices, ipadAccepted: false}}});
    fireEvent.click(screen.getByRole('button', {name: /Ord på: Svenska/}));
    expect(screen.queryByRole('button', {name: 'Íslenska'})).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', {name: /Ord på: Svenska/}));
    fireEvent.click(screen.getByRole('button', {name: /Ledtråd på: Svenska/}));
    expect(screen.queryByRole('button', {name: 'Íslenska'})).not.toBeInTheDocument();
  });

  it('starts and changes an Icelandic round with independent Swedish clues', async () => {
    mount();
    chooseIcelandic(/Ord på: Svenska/);
    expect(screen.getByRole('button', {name: /Ord på: Íslenska/})).toBeInTheDocument();
    expect(screen.getByRole('button', {name: /Ledtråd på: Svenska/})).toBeInTheDocument();
    expect(screen.getByText('Direkt provledtråd')).toHaveAttribute('lang', 'sv');
    expect(screen.getByRole('button', {name: 'Þ'})).toBeInTheDocument();
    fireEvent.keyDown(window, {key: 'å'});
    expect(screen.getByLabelText('Fel: 0 / 6')).toBeInTheDocument();
    fireEvent.keyDown(window, {key: 'a\u0301'});
    expect(screen.getByRole('button', {name: 'Á'})).toBeDisabled();
    fireEvent.click(screen.getByRole('button', {name: 'Hör ledtråden'}));
    expect(speakText).toHaveBeenLastCalledWith('Direkt provledtråd', 'sv');
    fireEvent.click(screen.getByRole('button', {name: 'Nytt ord'}));
    expect(screen.getByRole('button', {name: 'Á'})).toBeEnabled();
    expect(screen.getByRole('button', {name: /Ord på: Íslenska/})).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', {name: /Ångra/}));
    expect(screen.getByRole('button', {name: 'Á'})).toBeDisabled();

    fireEvent.click(screen.getByRole('button', {name: /Spelinställningar/}));
    fireEvent.click(screen.getByRole('button', {name: /Ändra svårighetsgrad/}));
    const settings = await screen.findByRole('dialog');
    fireEvent.click(within(settings).getByRole('button', {name: 'Vaga'}));
    fireEvent.keyDown(settings, {key: 'Escape'});
    expect(await screen.findByText('Vag provledtråd')).toHaveAttribute('lang', 'sv');
    expect(screen.getByRole('button', {name: /Ord på: Íslenska/})).toBeInTheDocument();
  });

  it('solves a Swedish answer with Icelandic clues in the real game', async () => {
    mount();
    chooseIcelandic(/Ledtråd på: Svenska/);
    expect(screen.getByRole('button', {name: /Ord på: Svenska/})).toBeInTheDocument();
    expect(screen.getByRole('button', {name: /Ledtråd på: Íslenska/})).toBeInTheDocument();
    expect(screen.getByText('Bein vísbending')).toHaveAttribute('lang', 'is');
    expect(screen.queryByRole('button', {name: 'Þ'})).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', {name: 'Hör ledtråden'}));
    expect(speakText).toHaveBeenLastCalledWith('Bein vísbending', 'is');
    for (const letter of ['K', 'A', 'T']) fireEvent.click(screen.getByRole('button', {name: letter}));
    const result = await screen.findByRole('dialog');
    expect(result).toHaveTextContent('KATT');
    fireEvent.click(within(result).getByRole('button', {name: 'Läs upp igen'}));
    expect(speakText).toHaveBeenLastCalledWith('KATT', 'sv', expect.anything());
  });
});
