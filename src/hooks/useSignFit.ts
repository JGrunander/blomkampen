import { useSyncExternalStore, useLayoutEffect, type RefObject } from 'react';

const query = '(max-width: 599px), (max-height: 499px) and (max-width: 960px) and (pointer: coarse)';
function subscribe(update: () => void) {
  const media = window.matchMedia?.(query);
  media?.addEventListener?.('change', update);
  return () => media?.removeEventListener?.('change', update);
}
export function useCompactSignScreen() {
  return useSyncExternalStore(subscribe, () => !!window.matchMedia?.(query).matches, () => false);
}
export function useSignFit(ref: RefObject<HTMLElement | null>, active: boolean, word: string) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!active || !root || !window.matchMedia) return;
    const mobile = window.matchMedia(query);
    const find = (q:string) => root.querySelector<HTMLElement>(q);
    let frame = 0;
    let centered: HTMLElement | null = null;
    const reset = () => {
      centered?.style.removeProperty('translate');
      centered = null;
      const text = find('.hint-clue-text');
      text?.style.removeProperty('font-size');
      text?.style.removeProperty('line-height');
      text?.style.removeProperty('overflow-wrap');
      root.style.removeProperty('--sign-fit-scale');
      root.style.removeProperty('--sign-fit-height');
    };
    function fit() {
      if (!root) return;
      if (!mobile.matches) { reset(); return; }
      const text = find('.hint-clue-text');
      if (text) {
        text.style.removeProperty('font-size');
        text.style.lineHeight = '1.32';
        text.style.overflowWrap = 'anywhere';
        let hi = parseFloat(getComputedStyle(text).fontSize), lo = 1;
        const range = document.createRange();
        range.selectNodeContents(text);
        const fits = () => {
          const lines: number[] = [];
          for (const r of Array.from(range.getClientRects())) {
            if (r.width && !lines.some(y => Math.abs(y-r.top)<1)) lines.push(r.top);
          }
          return lines.length <= 3;
        };
        if (!fits()) {
          for (let n=0;n<9;n++) {
            const mid = (lo+hi)/2;
            text.style.fontSize = mid+'px';
            if (fits()) lo=mid; else hi=mid;
          }
          text.style.fontSize = lo+'px';
        }
      }
      const row = find('.sign-flower-row');
      const bottom = find('[data-testid="flower-word-class"]') ?? find('.word-game-play-area');
      if (!row || !bottom || !row.offsetWidth) return;
      if (centered !== row) centered?.style.removeProperty('translate');
      centered = row;
      row.style.removeProperty('translate');
      const box = row.getBoundingClientRect();
      if (!box.width) return;
      const scale = box.width / row.offsetWidth;
      const hint = find('.hint-shell');
      if (!hint) return;
      const top = Math.max(hint.getBoundingClientRect().bottom,
        find('.menu-row')?.getBoundingClientRect().bottom ?? 0);
      const available = Math.floor((bottom.getBoundingClientRect().top - top) / scale) - 8;
      const steps = !!row.querySelector('button.aspect-square');
      const reserve = steps ? Math.min(172, row.offsetWidth * .65) : row.offsetWidth * .55;
      const maxFlowerWidth = Math.max(1,row.offsetWidth - reserve - 4);
      const height = Math.max(1, Math.min(available, Math.floor(maxFlowerWidth * 256 / 192)));
      const factor = height / 256;
      root.style.setProperty('--sign-fit-scale',String(factor));
      root.style.setProperty('--sign-fit-height',Math.floor(height)+'px');
      // Measure after sizing. Translation does not move the keyboard or the clue.
      const upper = Math.max(hint.getBoundingClientRect().bottom,
        find('.menu-row')?.getBoundingClientRect().bottom ?? 0);
      const lower = bottom.getBoundingClientRect().top;
      const fitted = row.getBoundingClientRect();
      if (lower > upper && fitted.height > 0) {
        const dy = ((upper + lower) - (fitted.top + fitted.bottom)) / (2 * scale);
        row.style.setProperty('translate', '0 ' + dy + 'px');
      }
    }
    const schedule = () => { cancelAnimationFrame(frame); frame=requestAnimationFrame(fit); };
    fit();
    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
    resize?.observe(root);
    root.querySelectorAll('.sign-flower-row,[data-testid="flower-word-class"],.hint-flower-group,.hint-shell,.word-game-play-area,.menu-row,.game-title-row').forEach(el => resize?.observe(el));
    const changes = new MutationObserver(schedule);
    changes.observe(root,{subtree:true,childList:true,characterData:true});
    window.addEventListener('resize',schedule);
    mobile.addEventListener?.('change',schedule);
    document.fonts?.addEventListener('loadingdone',schedule);
    return () => {
      resize?.disconnect(); changes.disconnect(); cancelAnimationFrame(frame);
      window.removeEventListener('resize',schedule);
      mobile.removeEventListener?.('change',schedule);
      document.fonts?.removeEventListener('loadingdone',schedule);
      reset();
    };
  },[ref,active,word]);
}
