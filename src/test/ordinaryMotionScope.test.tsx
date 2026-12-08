import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { readFileSync } from 'node:fs';
import { parse } from 'postcss';
import HangmanGame from '@/components/HangmanGame';

vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
vi.mock('@/content/runtime', async (importOriginal) => ({
  ...await importOriginal<typeof import('@/content/runtime')>(),
  publishedWords: () => [],
}));
vi.mock('@/hooks/useLetterSounds', () => ({ useLetterSounds: () => ({ playCorrectSound: vi.fn(), playWrongSound: vi.fn() }) }));
afterEach(() => { cleanup(); vi.restoreAllMocks(); localStorage.clear(); });

describe('ordinary game reduced motion scope', () => {
  it('preserves manual zoom when the motion preference changes', () => {
    let matches = false;
    const listeners = new Set<() => void>();
    vi.spyOn(window, 'matchMedia').mockImplementation(() => ({ get matches() { return matches; }, media: '', onchange: null,
      addEventListener: (_: string, fn: () => void) => listeners.add(fn), removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
      addListener: () => {}, removeListener: () => {}, dispatchEvent: () => true }) as unknown as MediaQueryList);
    localStorage.setItem('blomkampen.audioIntroSeen', '1');
    const { container } = render(<MemoryRouter><HangmanGame forcedLanguage="sv" customWords={[
      { word: 'SOL', hint: 'En stjärna.', category: 'Natur', difficulty: 'easy' },
    ]} /></MemoryRouter>);
    const content = container.querySelector<HTMLElement>('.game-content')!;
    fireEvent.click(screen.getByRole('button',{name:'Spelinställningar'}));
  fireEvent.click(screen.getByRole('button',{name:'Zooma spelet'}));
  fireEvent.click(screen.getAllByRole('button',{name:'Zooma spelet'})[1]);
    fireEvent.click(screen.getByRole('button', { name: 'Helsida' }));
    fireEvent.change(screen.getByRole('slider', { name: 'Helsidans storlek' }), { target: { value: '95' } });
    const zoom = content.style.transform;
    expect(zoom).toBe('scale(var(--page-preview-scale, 0.95))');
    expect(content.style.transition).toBe('none');
    act(() => { matches = true; listeners.forEach(fn => fn()); });
    expect(content.style.transition).toBe('none'); expect(content.style.transform).toBe(zoom);
    act(() => { matches = false; listeners.forEach(fn => fn()); });
    expect(content.style.transition).toBe('none'); expect(content.style.transform).toBe(zoom);
  });

  it('has scoped media rules stopping CSS animation and transition without resetting layout', () => {
    const css = parse(readFileSync('src/index.css', 'utf8'));
    const rules: { selector: string; declarations: Map<string, string>; important: Set<string> }[] = [];
    css.walkAtRules('media', media => {
      if (!media.params.includes('prefers-reduced-motion: reduce')) return;
      media.walkRules(rule => {
        const declarations = new Map<string, string>();
        const important = new Set<string>();
        rule.walkDecls(decl => { declarations.set(decl.prop, decl.value); if (decl.important) important.add(decl.prop); });
        rules.push({ selector: rule.selector, declarations, important });
      });
    });
    const scoped = rules.find(rule => rule.selector.split(',').map(x => x.trim()).includes('.word-game-shell *'));
    expect(scoped).toBeDefined();
    expect(scoped!.selector.split(',').every(x => x.trim().startsWith('.word-game-shell'))).toBe(true);
    expect(scoped!.declarations.get('animation')).toBe('none');
    expect(scoped!.declarations.get('transition-duration')).toBe('0s');
    expect(scoped!.important.has('animation')).toBe(true);
    expect(scoped!.important.has('transition-duration')).toBe(true);
    for (const prop of ['transform', 'zoom', 'display', 'color', 'background']) expect(scoped!.declarations.has(prop)).toBe(false);
  });

  it('does not start a new view fade just because the preference changes', () => {
    let matches = true;
    const listeners = new Set<() => void>();
    vi.spyOn(window, 'matchMedia').mockImplementation(() => ({ get matches() { return matches; }, media: '', onchange: null,
      addEventListener: (_: string, fn: () => void) => listeners.add(fn), removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
      addListener: () => {}, removeListener: () => {}, dispatchEvent: () => true }) as unknown as MediaQueryList);
    localStorage.setItem('blomkampen.audioIntroSeen', '1');
    const { container } = render(<MemoryRouter><HangmanGame forcedLanguage="sv" customWords={[
      { word: 'SOL', hint: 'En stjärna.', category: 'Natur', difficulty: 'easy' },
    ]} /></MemoryRouter>);
    const content = container.querySelector<HTMLElement>('.game-content')!;
    const cancel = vi.fn();
    const animate = vi.fn(() => ({ cancel }));
    Object.defineProperty(content, 'animate', { configurable: true, value: animate });
    act(() => { matches = false; listeners.forEach(fn => fn()); });
    expect(animate).not.toHaveBeenCalled();
    act(() => { matches = true; listeners.forEach(fn => fn()); });
    expect(cancel).not.toHaveBeenCalled();
    expect(content.style.transition).toBe('none');
  });

  it('retains the normal title animation outside the reduced-motion media query', () => {
    const css = parse(readFileSync('src/index.css', 'utf8'));
    let found = false;
    css.walkRules('.parklek-title span', rule => {
      if (rule.parent?.type !== 'root') return;
      rule.walkDecls('animation', decl => { if (decl.value.includes('subtleFloat')) found = true; });
    });
    expect(found).toBe(true);
  });
});
