import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useSystemReducedMotion } from '@/hooks/useSystemReducedMotion';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

function system(initial: boolean, legacy = false) {
  let matches = initial;
  const listeners = new Set<() => void>();
  const add = vi.fn((...args: unknown[]) => listeners.add(args[args.length - 1] as () => void));
  const remove = vi.fn((...args: unknown[]) => listeners.delete(args[args.length - 1] as () => void));
  const media = {
    get matches() { return matches; },
    ...(legacy ? { addListener: add, removeListener: remove } : { addEventListener: add, removeEventListener: remove }),
  };
  const mock = vi.spyOn(window, 'matchMedia').mockImplementation(() => media as unknown as MediaQueryList);
  return { mock, listeners, change(value: boolean) { act(() => { matches = value; listeners.forEach(fn => fn()); }); } };
}

describe('system reduced motion subscription', () => {
  it.each([true, false])('reads the actual initial preference %s', initial => {
    const s = system(initial);
    const { result } = renderHook(useSystemReducedMotion);
    expect(result.current).toBe(initial);
    expect(s.mock).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)');
  });

  it.each([false, true])('follows changes in both directions with legacy=%s', legacy => {
    const s = system(false, legacy);
    const { result } = renderHook(useSystemReducedMotion);
    s.change(true); expect(result.current).toBe(true);
    s.change(false); expect(result.current).toBe(false);
  });

  it.each([false, true])('removes only its own listener with legacy=%s', legacy => {
    const s = system(false, legacy);
    const unrelated = () => {};
    s.listeners.add(unrelated);
    const { unmount } = renderHook(useSystemReducedMotion);
    expect(s.listeners.size).toBe(2);
    unmount(); expect([...s.listeners]).toEqual([unrelated]);
  });

  it('uses normal motion safely when matchMedia is unavailable', () => {
    const descriptor = Object.getOwnPropertyDescriptor(window, 'matchMedia')!;
    Object.defineProperty(window, 'matchMedia', { configurable: true, value: undefined });
    try {
      const { result, unmount } = renderHook(useSystemReducedMotion);
      expect(result.current).toBe(false);
      unmount();
    } finally {
      Object.defineProperty(window, 'matchMedia', descriptor);
    }
  });
});
