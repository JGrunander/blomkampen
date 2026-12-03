import {render, cleanup, act} from '@testing-library/react';
import {afterEach, expect, it, vi} from 'vitest';
import HintCard from '../components/HintCard';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
it('keeps one category prefix before the clue across content and orientation changes without resize measurement', () => {
  let listener: () => void = () => {};
  const media = {matches:true,addEventListener:vi.fn((_:string, fn:()=>void)=>{listener=fn;}),removeEventListener:vi.fn()};
  vi.stubGlobal('matchMedia',vi.fn(()=>media));
  const resize=vi.fn();
  vi.stubGlobal('ResizeObserver',resize);
  const {container,rerender,unmount}=render(<HintCard category="Högtider" hint="Vi dekorerar den till jul."/>);
  expect(container.querySelector('.hint-category-prefix .hint-category-label')).not.toBeNull();
  expect(container.querySelector('.hint-portrait-toolbar .hint-category-label')).toBeNull();
  rerender(<HintCard category="Mat" hint="Kort ledtråd."/>);
  expect(container.querySelector('.hint-category-prefix .hint-category-label')).not.toBeNull();
  expect(resize).not.toHaveBeenCalled();
  act(()=>{media.matches=false;listener();});
  expect(container.querySelector('.hint-card-header .hint-category-label')).toBeNull();
  expect(container.querySelectorAll('.hint-category-label')).toHaveLength(1);
  const chip=container.querySelector('.hint-category-prefix')!;
  const category=chip.querySelector('.hint-category-label')!;
  const divider=chip.querySelector(':scope > [aria-hidden="true"]')!;
  const clue=container.querySelector('.hint-clue-text')!;
  expect(container.querySelector('.hint-card-body > p')?.textContent).toMatch(/Mat\s*Kort ledtråd\./);
  expect(divider).not.toBeNull();
  expect(divider.className).toContain('border-s');
  expect(container.querySelectorAll('.hint-category-prefix > [aria-hidden="true"]')).toHaveLength(1);
  expect(category.compareDocumentPosition(divider) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(divider.compareDocumentPosition(clue) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  const replay=container.querySelector('.hint-card-body > p > .hint-read-aloud')!;
  expect(replay).not.toBeNull();
  expect(replay.previousElementSibling?.className).toBe('hint-clue-text');
  expect(chip.compareDocumentPosition(replay) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(container.querySelectorAll('.hint-read-aloud')).toHaveLength(1);
  unmount();
  expect(media.removeEventListener).toHaveBeenCalledWith('change',listener);
});

it('uses the exercise category ID for decorative artwork without replacing the label or clue', () => {
  const {container, rerender} = render(<HintCard category="🍎 Food" categoryId="food" hint="An everyday clue." language="en"/>);
  const art = container.querySelector('[data-clue-category-art="Mat"]');
  expect(art).not.toBeNull();
  expect(art?.getAttribute('aria-hidden')).toBe('true');
  expect(art?.parentElement?.textContent?.trim()).toBe('Food');
  expect(art!.compareDocumentPosition(container.querySelector('.hint-clue-text')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  rerender(<HintCard category="Ordklasser i meningar" categoryId="practice-wordclasses" hint="Haren springer ___." partOfSpeech="adverb" hideWordClass/>);
  expect(container.querySelector('[data-clue-category-art="practice-wordclasses"]')).not.toBeNull();
  expect(container.querySelector('.hint-word-class')?.textContent ?? '').toBe('');
  rerender(<HintCard category="🔍 Något ätbart" hint="En vag ledtråd."/>);
  expect(container.querySelector('[data-clue-category-art]')).toBeNull();
});





