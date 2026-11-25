import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { gameCanvasWidth, gameFitScale, useGameScreenFit } from '../hooks/useGameScreenFit';

const metrics = { width: 1500, logicalWidth: 1100, availableHeight: 900, contentHeight: 700, large: true };

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('landscape canvas width', () => {
  it.each([[1024,768,1000],[1180,820,1156],[1366,768,1342],[1920,1080,1440],[2560,1440,1440]])('widens the ordinary landscape canvas at %s × %s', (width,height,expected) => {
    expect(gameCanvasWidth(width,height,'word')).toBe(expected);
    expect(expected).toBeLessThanOrEqual(width-24);
  });
  it.each([[390,844],[844,390],[740,600]])('preserves the phone canvas at %s × %s', (width,height) => {
    expect(gameCanvasWidth(width,height,'word')).toBe(width);
  });
  it('retains portrait and Bornholmslek width limits', () => {
    expect(gameCanvasWidth(1200,1600,'word')).toBe(1100);
    expect(gameCanvasWidth(1920,1080,'sound')).toBe(1100);
  });
});

describe('screen-fit bounds', () => {
  it('uses available height without exceeding it', () => {
    const scale = gameFitScale(metrics);
    expect(scale).toBeGreaterThan(100);
    expect(metrics.contentHeight * scale / 100).toBeLessThanOrEqual(metrics.availableHeight);
  });
  it('limits width even on very tall screens', () => {
    const scale = gameFitScale({ ...metrics, width: 1150, availableHeight: 1600 });
    expect(metrics.logicalWidth * scale / 100).toBeLessThanOrEqual(1150);
  });
  it('caps enlargement on very large monitors', () => {
    expect(gameFitScale({ ...metrics, width: 3840, availableHeight: 2160 })).toBe(135);
  });
  it('allows overflow rather than shrinking readable controls', () => {
    expect(gameFitScale({ ...metrics, availableHeight: 300 })).toBe(75);
  });
  it('fits phones without enlargement or excessive shrinking', () => {
    expect(gameFitScale({ ...metrics, large: false })).toBe(100);
    expect(gameFitScale({ ...metrics, large: false, availableHeight: 600 })).toBe(85);
    expect(gameFitScale({ ...metrics, large: false, availableHeight: 350 })).toBe(70);
  });
  it('handles an unmeasured canvas', () => {
    expect(gameFitScale({ ...metrics, contentHeight: 0 })).toBe(100);
  });
});

function setup(width = 1366, height = 900, contentHeight = 650) {
  const geometry = { width, height, contentHeight };
  vi.spyOn(window, 'innerHeight', 'get').mockImplementation(() => geometry.height);
  const host = document.createElement('div');
  const frame = document.createElement('div');
  const content = document.createElement('div');
  host.append(frame); frame.append(content);
  Object.defineProperty(host, 'clientWidth', { get: () => geometry.width });
  Object.defineProperty(content, 'offsetHeight', { get: () => geometry.contentHeight });
  const callbacks: Array<() => void> = [];
  const disconnect = vi.fn();
  vi.stubGlobal('ResizeObserver', class {
    constructor(callback: () => void) { callbacks.push(callback); }
    observe = vi.fn(); disconnect = disconnect;
  });
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => { callback(0); return 1; });
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
  const refs = { frame: { current: frame }, content: { current: content } };
  return { geometry, refs, callbacks, disconnect };
}

describe('live layout measurement', () => {
  it('measures native height rather than transformed geometry', () => {
    const fixture = setup();
    const { result } = renderHook(() => useGameScreenFit(fixture.refs.frame, fixture.refs.content, 'word:sv'));
    expect(result.current.contentHeight).toBe(650);
    expect(result.current.logicalWidth).toBe(1342);
    expect(result.current.autoScale).toBe(100);
  });
  it('recalculates on fullscreen changes and preserves game state', () => {
    const fixture = setup();
    const { result } = renderHook(() => {
      const [answer, setAnswer] = useState('A');
      const fit = useGameScreenFit(fixture.refs.frame, fixture.refs.content, 'word:sv');
      return { fit, answer, setAnswer };
    });
    act(() => result.current.setAnswer('AB'));
    act(() => {
      fixture.geometry.width = 1920; fixture.geometry.height = 1080;
      document.dispatchEvent(new Event('fullscreenchange'));
    });
    expect(result.current.fit.logicalWidth).toBe(1440);
    expect(result.current.fit.autoScale).toBe(131);
    expect(result.current.answer).toBe('AB');
  });
  it('does not grow controls again when the next clue is shorter', () => {
    const fixture = setup();
    const { result } = renderHook(() => useGameScreenFit(fixture.refs.frame, fixture.refs.content, 'word:sv'));
    act(() => { fixture.geometry.contentHeight = 850; fixture.callbacks[0](); });
    const scale = result.current.autoScale;
    act(() => { fixture.geometry.contentHeight = 500; fixture.callbacks[0](); });
    expect(result.current.autoScale).toBe(scale);
    expect(result.current.contentHeight).toBe(500);
  });
  it('does not reduce automatic zoom when the temporary size panel opens', () => {
    const fixture = setup();
    const { result } = renderHook(() => useGameScreenFit(fixture.refs.frame, fixture.refs.content, 'word:sv'));
    const initialScale = result.current.autoScale;
    const panel = document.createElement('div');
    panel.className = 'size-panel';
    panel.dataset.visible = 'true';
    fixture.refs.content.current.append(panel);
    act(() => { fixture.geometry.contentHeight = 1100; fixture.callbacks[0](); });
    expect(result.current.contentHeight).toBe(1100);
    expect(result.current.autoScale).toBe(initialScale);
    panel.remove();
    act(() => { fixture.geometry.contentHeight = 1000; fixture.callbacks[0](); });
    expect(result.current.autoScale).toBeLessThan(initialScale);
  });
  it('starts a fresh fit profile when the exercise mode changes', () => {
    const fixture = setup(1920, 1080, 950);
    const { result, rerender } = renderHook(({ mode }) => useGameScreenFit(fixture.refs.frame, fixture.refs.content, mode), { initialProps: { mode: 'word:sv' } });
    const previous = result.current.autoScale;
    fixture.geometry.contentHeight = 500;
    rerender({ mode: 'course:en' });
    expect(result.current.autoScale).toBeGreaterThan(previous);
  });
  it.each([[390, 844], [844, 390]])('preserves phone composition at %s × %s', (width, height) => {
    const fixture = setup(width, height);
    const { result } = renderHook(() => useGameScreenFit(fixture.refs.frame, fixture.refs.content, 'word:sv'));
    expect(result.current.large).toBe(false);
    expect(result.current.logicalWidth).toBe(width);
  });
  it('responds to rotation without remounting the exercise', () => {
    const fixture = setup(844, 390);
    const { result } = renderHook(() => useGameScreenFit(fixture.refs.frame, fixture.refs.content, 'word:sv'));
    act(() => {
      fixture.geometry.width = 1024; fixture.geometry.height = 768;
      window.dispatchEvent(new Event('resize'));
    });
    expect(result.current.large).toBe(true);
    expect(result.current.logicalWidth).toBe(1000);
  });
  it('disconnects observers and event listeners on unmount', () => {
    const fixture = setup();
    const remove = vi.spyOn(window, 'removeEventListener');
    const { unmount } = renderHook(() => useGameScreenFit(fixture.refs.frame, fixture.refs.content, 'word:sv'));
    unmount();
    expect(fixture.disconnect).toHaveBeenCalledOnce();
    expect(remove).toHaveBeenCalledWith('resize', expect.any(Function));
  });
});


describe('Bornholmslek fit profile', () => {
  it('fits a tall exercise within the available height', () => {
    const tall = { ...metrics, availableHeight: 720, contentHeight: 850 };
    expect(gameFitScale(tall)).toBe(84);
    expect(tall.contentHeight * gameFitScale(tall) / 100).toBeLessThanOrEqual(tall.availableHeight);
  });
  it('refits on fullscreen entry and exit without changing exercise state', () => {
    const fixture = setup(1366, 768, 850);
    const { result } = renderHook(() => {
      const [count, setCount] = useState(2);
      return { fit: useGameScreenFit(fixture.refs.frame, fixture.refs.content, 'syllables:sv', 'sound'), count, setCount };
    });
    const normalScale = result.current.fit.autoScale;
    act(() => result.current.setCount(3));
    act(() => {
      fixture.geometry.width = 1920; fixture.geometry.height = 1080;
      document.dispatchEvent(new Event('fullscreenchange'));
    });
    expect(result.current.fit.autoScale).toBeGreaterThan(normalScale);
    expect(result.current.count).toBe(3);
    act(() => {
      fixture.geometry.width = 1366; fixture.geometry.height = 768;
      document.dispatchEvent(new Event('fullscreenchange'));
    });
    expect(result.current.fit.autoScale).toBe(normalScale);
    expect(result.current.count).toBe(3);
  });
});

