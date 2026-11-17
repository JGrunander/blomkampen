import {useEffect, type RefObject} from 'react';

/** Measure unscaled title geometry, so the clue shares its width at every zoom. */
export function useClueTitleWidth(content: RefObject<HTMLDivElement>, layoutKey: string) {
  useEffect(() => {
    const canvas = content.current;
    const title = canvas?.querySelector<HTMLElement>('.game-title-row');
    if (!canvas || !title) return;
    let disposed = false;
    const measure = () => {
      if (disposed) return;
      if (title.offsetWidth > 0) canvas.style.setProperty('--clue-title-width', `${title.offsetWidth}px`);
    };
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(title);
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure);
    measure();
    return () => {
      disposed = true;
      observer?.disconnect();
      window.removeEventListener('resize', measure);
      canvas.style.removeProperty('--clue-title-width');
    };
  }, [content, layoutKey]);
}
