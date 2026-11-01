import { useLayoutEffect, useRef } from 'react';

/** Fit the actual localized lettering inside the portrait header's middle column. */
export function usePortraitTitleFit(title: string) {
 const ref = useRef<HTMLButtonElement>(null);
 useLayoutEffect(() => {
  const button = ref.current;
  if (!button) return;
  const media = window.matchMedia('(max-width: 767px) and (orientation: portrait)');
  let disposed = false;
  const fit = () => {
   if (disposed) return;
   if (!media.matches) { button.style.removeProperty('--portrait-title-size'); return; }
   const letters = Array.from(button.children).filter((node): node is HTMLSpanElement => node instanceof HTMLSpanElement);
   if (!letters.length || !button.clientWidth) return;
   // Measure at a known size in layout pixels, unaffected by the game's zoom.
   button.style.setProperty('--portrait-title-size', '40px');
   const widths = letters.reduce((sum, letter) => sum + letter.offsetWidth, 0);
   const spacing = letters.reduce((sum, letter) => {
    const style = getComputedStyle(letter);
    return sum + parseFloat(style.marginLeft) + parseFloat(style.marginRight);
   }, 0);
   button.style.setProperty('--portrait-title-size', `${Math.min(64, Math.max(12, 40 * (button.clientWidth - spacing - 2) / widths))}px`);
  };
  const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
  observer?.observe(button);
  window.addEventListener('resize', fit);
  media.addEventListener('change', fit);
  void document.fonts?.ready.then(fit);
  fit();
  return () => { disposed = true; observer?.disconnect(); window.removeEventListener('resize', fit); media.removeEventListener('change', fit); };
 }, [title]);
 return ref;
}
