import {afterEach, describe, expect, it, vi} from 'vitest';
import {getBestVoice, getLangTag, speakText} from '@/utils/speechHelper';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

function voice(lang: string, name: string): SpeechSynthesisVoice {
  return {lang, name, voiceURI: lang, localService: true, default: false};
}

describe('Icelandic speech', () => {
  it('prefers is-IS and can select a second Icelandic voice', () => {
    const other = voice('sv-SE', 'Swedish natural');
    const generic = voice('is', 'Icelandic natural');
    const primary = voice('is_IS', 'Icelandic');
    vi.stubGlobal('speechSynthesis', {getVoices: () => [other, generic, primary]});
    expect(getLangTag('is')).toBe('is-IS');
    expect(getBestVoice('is')).toBe(primary);
    expect(getBestVoice('is', 'Þetta er köttur.', [primary])).toBe(generic);
    expect(getBestVoice('is', '', [primary, generic])).toBeNull();
    expect(getBestVoice('sv')).toBe(other);
  });

  it('reports unavailable without speaking Icelandic in another language', async () => {
    vi.useFakeTimers();
    const speak = vi.fn();
    vi.stubGlobal('speechSynthesis', {
      getVoices: () => [voice('sv-SE', 'Swedish'), voice('en-US', 'English')],
      cancel: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      speak,
    });
    const result = speakText('Þetta er köttur.', 'is');
    await vi.advanceTimersByTimeAsync(1200);
    await expect(result).resolves.toBe('unavailable');
    expect(speak).not.toHaveBeenCalled();
  });

  it('sends NFC Icelandic text to the selected speech voice', async () => {
    vi.useFakeTimers();
    const icelandicVoice = voice('is-IS', 'Icelandic');
    const speak = vi.fn(utterance => utterance.onend());
    vi.stubGlobal('SpeechSynthesisUtterance', class {
      constructor(readonly text: string) {}
    });
    vi.stubGlobal('speechSynthesis', {
      getVoices: () => [icelandicVoice],
      cancel: vi.fn(),
      speak,
    });
    const result = speakText('  Þetta er köttur.  '.normalize('NFD'), 'is');
    await vi.advanceTimersByTimeAsync(50);
    await expect(result).resolves.toBe('spoken');
    expect(speak).toHaveBeenCalledWith(expect.objectContaining({
      text: 'Þetta er köttur.',
      lang: 'is-IS',
      voice: icelandicVoice,
    }));
  });
});
