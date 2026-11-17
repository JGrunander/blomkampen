import {render, cleanup, act} from '@testing-library/react';
import {afterEach, expect, it, vi} from 'vitest';
import HintCard from '../components/HintCard';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
it('keeps one category chip above the clue across content and orientation changes without resize measurement', () => {
  let listener: () => void = () => {};
  const media = {matches:true,addEventListener:vi.fn((_:string, fn:()=>void)=>{listener=fn;}),removeEventListener:vi.fn()};
  vi.stubGlobal('matchMedia',vi.fn(()=>media));
  const resize=vi.fn();
  vi.stubGlobal('ResizeObserver',resize);
  const {container,rerender,unmount}=render(<HintCard category="Högtider" hint="Vi dekorerar den till jul."/>);
  expect(container.querySelector('.hint-clue-category .hint-category-label')).not.toBeNull();
  expect(container.querySelector('.hint-portrait-toolbar .hint-category-label')).toBeNull();
  rerender(<HintCard category="Mat" hint="Kort ledtråd."/>);
  expect(container.querySelector('.hint-clue-category .hint-category-label')).not.toBeNull();
  expect(resize).not.toHaveBeenCalled();
  act(()=>{media.matches=false;listener();});
  expect(container.querySelector('.hint-card-header .hint-category-label')).toBeNull();
  expect(container.querySelectorAll('.hint-category-label')).toHaveLength(1);
  const chip=container.querySelector('.hint-clue-category')!;
  const body=container.querySelector('.hint-card-body')!;
  expect(chip.compareDocumentPosition(body) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  unmount();
  expect(media.removeEventListener).toHaveBeenCalledWith('change',listener);
});

