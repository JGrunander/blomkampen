import {render, cleanup, act} from '@testing-library/react';
import {afterEach, expect, it, vi} from 'vitest';
import HintCard from '../components/HintCard';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
it('starts with a stable portrait category row and only moves it on orientation change', () => {
  let listener: () => void = () => {};
  const media = {matches:true,addEventListener:vi.fn((_:string, fn:()=>void)=>{listener=fn;}),removeEventListener:vi.fn()};
  vi.stubGlobal('matchMedia',vi.fn(()=>media));
  const resize=vi.fn();
  vi.stubGlobal('ResizeObserver',resize);
  const {container,rerender,unmount}=render(<HintCard category="Högtider" hint="Vi dekorerar den till jul."/>);
  expect(container.querySelector('.hint-portrait-toolbar .hint-category-label')).not.toBeNull();
  expect(container.querySelector('.hint-card-header .hint-category-label')).toBeNull();
  rerender(<HintCard category="Mat" hint="Kort ledtråd."/>);
  expect(container.querySelector('.hint-portrait-toolbar .hint-category-label')).not.toBeNull();
  expect(resize).not.toHaveBeenCalled();
  act(()=>{media.matches=false;listener();});
  expect(container.querySelector('.hint-card-header .hint-category-label')).not.toBeNull();
  unmount();
  expect(media.removeEventListener).toHaveBeenCalledWith('change',listener);
});
