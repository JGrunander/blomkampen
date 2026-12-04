import { useLayoutEffect, useRef } from 'react';

/** Fit the actual localized lettering inside the portrait header's middle column. */
export function usePortraitTitleFit<T extends HTMLElement = HTMLButtonElement>(title: string, soundPlay = false) {
 const ref = useRef<T | null>(null);
 useLayoutEffect(() => {
  const heading = ref.current;
  if (!heading) return;
  const media = window.matchMedia('(max-width: 767px) and (orientation: portrait)');
  let disposed = false;
  const fit = () => {
   if (disposed) return;
   if (!media.matches) { heading.style.removeProperty('--portrait-title-size'); return; }
   const letters = Array.from(heading.children).filter((node): node is HTMLSpanElement => node instanceof HTMLSpanElement);
   if (!letters.length || !heading.clientWidth) return;
   // Measure at a known size in layout pixels, unaffected by the game's zoom.
   heading.style.removeProperty('--portrait-title-size');
   const preferredSize = parseFloat(getComputedStyle(letters[0]).fontSize);
   const widths = letters.reduce((sum, letter) => sum + letter.offsetWidth, 0);
   const spacing = letters.reduce((sum, letter) => {
    const style = getComputedStyle(letter);
    return sum + parseFloat(style.marginLeft) + parseFloat(style.marginRight);
   }, 0);
   heading.style.setProperty('--portrait-title-size', `${Math.min(preferredSize, Math.max(12, preferredSize * (heading.clientWidth - spacing - 2) / widths))}px`);
  };
  const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
  observer?.observe(heading);
  window.addEventListener('resize', fit);
  media.addEventListener('change', fit);
  void document.fonts?.ready.then(fit);
  fit();
  return () => { disposed = true; observer?.disconnect(); window.removeEventListener('resize', fit); media.removeEventListener('change', fit); };
 }, [title, soundPlay]);
 return ref;
}
