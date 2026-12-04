import { useSyncExternalStore } from 'react';

const query = '(prefers-reduced-motion: reduce)';
const mediaQuery = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function'
  ? window.matchMedia(query) : null;

function subscribe(onChange: () => void) {
  const media = mediaQuery();
  if (!media) return () => {};
  if (typeof media.addEventListener === 'function') {
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }
  media.addListener(onChange);
  return () => media.removeListener(onChange);
}

/** Follow the system preference, including changes while this view is mounted. */
export function useSystemReducedMotion() {
  return useSyncExternalStore(subscribe, () => mediaQuery()?.matches ?? false, () => false);
}
