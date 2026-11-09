import {render, cleanup, act} from '@testing-library/react';
import {afterEach, expect, it, vi} from 'vitest';
import HintCard from '../components/HintCard';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
it('keeps category in the metadata group across content and orientation changes without resize measurement', () => {
  let listener: () => void = () => {};
  const media = {matches:true,addEventListener:vi.fn((_:string, fn:()=>void)=>{listener=fn;}),removeEventListener:vi.fn()};
  vi.stubGlobal('matchMedia',vi.fn(()=>media));
  const resize=vi.fn();
  vi.stubGlobal('ResizeObserver',resize);
  const {container,rerender,unmount}=render(<HintCard category="Högtider" hint="Vi dekorerar den till jul."/>);
  expect(container.querySelector('.hint-card-meta .hint-category-label')).not.toBeNull();
  expect(container.querySelector('.hint-portrait-toolbar .hint-category-label')).toBeNull();
  rerender(<HintCard category="Mat" hint="Kort ledtråd."/>);
  expect(container.querySelector('.hint-card-meta .hint-category-label')).not.toBeNull();
  expect(resize).not.toHaveBeenCalled();
  act(()=>{media.matches=false;listener();});
  expect(container.querySelector('.hint-card-header .hint-category-label')).not.toBeNull();
  unmount();
  expect(media.removeEventListener).toHaveBeenCalledWith('change',listener);
});
