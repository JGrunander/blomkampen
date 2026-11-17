import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { gameFitScale, useGameScreenFit } from '../hooks/useGameScreenFit';

const metrics = { width: 1500, logicalWidth: 1100, availableHeight: 900, contentHeight: 700, large: true };

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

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
    expect(gameFitScale({ ...metrics, availableHeight: 300 })).toBe(100);
  });
  it('does not replace the established phone scale', () => {
    expect(gameFitScale({ ...metrics, large: false })).toBe(100);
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
  it.each([[768, 744], [1180, 1156], [1920, 1440]])('uses more ordinary-game width at %s px without crossing the viewport', (width, logicalWidth) => {
    const fixture = setup(width, 1000);
    const { result } = renderHook(() => useGameScreenFit(fixture.refs.frame, fixture.refs.content, 'word:sv', 'word'));
    expect(result.current.logicalWidth).toBe(logicalWidth);
    expect(result.current.logicalWidth * result.current.autoScale / 100).toBeLessThanOrEqual(width - 24);
  });
  it('keeps the existing Bornholmslek canvas width on a wide display', () => {
    const fixture = setup(1920, 1080);
    const { result } = renderHook(() => useGameScreenFit(fixture.refs.frame, fixture.refs.content, 'rhyme:sv', 'sound'));
    expect(result.current.logicalWidth).toBe(1100);
  });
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
  it('fits a tall exercise by reducing scale while leaving the ordinary game unchanged', () => {
    const tall = { ...metrics, availableHeight: 720, contentHeight: 850 };
    expect(gameFitScale({ ...tall, profile: 'sound' })).toBe(84);
    expect(gameFitScale({ ...tall, profile: 'word' })).toBe(100);
    expect(850 * .84).toBeLessThanOrEqual(720);
  });
  it('keeps the sound profile within its readable lower bound', () => {
    expect(gameFitScale({ ...metrics, availableHeight: 400, contentHeight: 900, profile: 'sound' })).toBe(80);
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

