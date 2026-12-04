import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { useNewWordUndo } from '@/hooks/useNewWordUndo';
afterEach(() => { vi.clearAllTimers(); vi.useRealTimers(); });
it('checks the real deadline even before a delayed timer callback runs', () => {
  vi.useFakeTimers();
  const { result } = renderHook(() => useNewWordUndo<string>('sv'));
  act(() => result.current.remember('old'));
  vi.setSystemTime(Date.now() + 3000);
  let value: string | null = 'unexpected';
  act(() => { value = result.current.take(); });
  expect(value).toBeNull();
  expect(result.current.canUndo).toBe(false);
});
it('removes its timer when unmounted', () => {
  vi.useFakeTimers();
  const { result, unmount } = renderHook(() => useNewWordUndo<string>('sv'));
  act(() => result.current.remember('old'));
  expect(vi.getTimerCount()).toBe(1);
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});
