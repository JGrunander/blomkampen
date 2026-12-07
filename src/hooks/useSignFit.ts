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
    let measured = '';
    let bounds = {left:0, width:1};
    function measure(img: HTMLImageElement) {
      if (!img.naturalWidth || measured === img.currentSrc) return;
      measured = img.currentSrc;
      bounds = {left:0, width:1};
      const canvas = document.createElement('canvas');
      const w = canvas.width = 360;
      const h = canvas.height = Math.max(1, Math.round(w * img.naturalHeight / img.naturalWidth));
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      try {
        ctx.drawImage(img,0,0,w,h);
        const data = ctx.getImageData(0,0,w,h).data;
        let left=w, right=-1;
        for (let i=0;i<data.length;i+=4) {
          if (data[i+3]<12 || Math.min(data[i],data[i+1],data[i+2])>242) continue;
          const x=(i/4)%w;
          left=Math.min(left,x); right=Math.max(right,x);
        }
        if (right>left) {
          left=Math.max(0,left-8);
          bounds={left:left/w,width:(Math.min(w,right+9)-left)/w};
        }
      } catch { /* Keep the entire source if pixels are unavailable. */ }
    }
    let centered: HTMLElement | null = null;
    const reset = () => {
      centered?.style.removeProperty('translate');
      for (const name of ['--art-width','--art-offset','--card-width']) root.style.removeProperty(name);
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
      const img = row.querySelector<HTMLImageElement>('img.common-sign-card-image');
      let factor = height / 256;
      if (img?.naturalWidth && img.naturalHeight) {
        measure(img);
        const ratio = img.naturalWidth / img.naturalHeight;
        const maxArt = Math.max(1,row.offsetWidth-192*factor-36);
        const width = Math.min(Math.max(1,height-8)*ratio,maxArt/bounds.width);
        const card = Math.ceil(width*bounds.width)+32;
        root.style.setProperty('--art-width',width+'px');
        root.style.setProperty('--art-offset',(-bounds.left*width)+'px');
        root.style.setProperty('--card-width',card+'px');
        factor=Math.max(.01,Math.min(Math.max(1,available)/256,(row.offsetWidth-card-4)/192));
      }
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
    root.addEventListener('load',schedule,true);
    window.addEventListener('resize',schedule);
    mobile.addEventListener?.('change',schedule);
    document.fonts?.addEventListener('loadingdone',schedule);
    return () => {
      resize?.disconnect(); changes.disconnect(); cancelAnimationFrame(frame);
      root.removeEventListener('load',schedule,true);
      window.removeEventListener('resize',schedule);
      mobile.removeEventListener?.('change',schedule);
      document.fonts?.removeEventListener('loadingdone',schedule);
      reset();
    };
  },[ref,active,word]);
}
