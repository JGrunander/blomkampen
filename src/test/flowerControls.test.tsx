import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import FlowerDisplay from '@/components/FlowerDisplay';
import HangmanGame from '@/components/HangmanGame';
import { MemoryRouter } from 'react-router-dom';

vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
vi.mock('@/content/runtime', async importOriginal => ({
  ...(await importOriginal<typeof import('@/content/runtime')>()),
  publishedWords: () => [],
}));
vi.mock('@/hooks/useLetterSounds', () => ({ useLetterSounds: () => ({ playCorrectSound: vi.fn(), playWrongSound: vi.fn() }) }));

afterEach(() => { cleanup(); localStorage.clear(); });
const base = { wrongGuesses: 0, maxWrong: 6, gameWon: false };
const names = [
  ['sv', 'Ändra blommans färg', 'Ändra krukans färg'],
  ['en', 'Change flower colour', 'Change pot colour'],
  ['fi', 'Vaihda kukan väriä', 'Vaihda ruukun väriä'],
  ['nb', 'Endre blomstens farge', 'Endre blomsterpottens farge'],
  ['da', 'Skift blomstens farve', 'Skift urtepottens farve'],
  ['de', 'Blütenfarbe ändern', 'Topffarbe ändern'],
  ['es', 'Cambiar el color de la flor', 'Cambiar el color de la maceta'],
  ['fr', 'Changer la couleur de la fleur', 'Changer la couleur du pot'],
  ['sr', 'Промени боју цвета', 'Промени боју саксије'],
  ['zh-Hans', '更改花朵颜色', '更改花盆颜色'],
  ['ja', '花の色を変える', '植木鉢の色を変える'],
  ['ko', '꽃 색 바꾸기', '화분 색 바꾸기'],
] as const;

describe('accessible flower appearance controls', () => {
  it.each(names)('has two named native controls in %s', (language, flower, pot) => {
    render(<FlowerDisplay {...base} language={language} onFlowerTypeChange={vi.fn()} onPotTypeChange={vi.fn()} />);
    for (const name of [flower, pot]) {
      const button = screen.getByRole('button', { name });
      expect(button.tagName).toBe('BUTTON');
      expect(button).toHaveAttribute('type', 'button');
      expect(button.tabIndex).toBe(0);
      expect(button).toHaveClass('focus-visible:outline');
      button.focus(); expect(button).toHaveFocus();
    }
    expect(screen.getAllByRole('button')).toHaveLength(2);
  });

  it('changes only the flower exactly once and keeps focus', () => {
    const flower = vi.fn(), pot = vi.fn(), parent = vi.fn();
    render(<div onClick={parent}><FlowerDisplay {...base} onFlowerTypeChange={flower} onPotTypeChange={pot} /></div>);
    const button = screen.getByRole('button', { name: names[0][1] });
    button.focus(); fireEvent.click(button);
    expect(flower).toHaveBeenCalledExactlyOnceWith('sunflower');
    expect(pot).not.toHaveBeenCalled(); expect(parent).not.toHaveBeenCalled();
    expect(button).toHaveFocus();
  });

  it('changes only the pot once, with one control for rim and body', () => {
    const flower = vi.fn(), pot = vi.fn();
    render(<FlowerDisplay {...base} onFlowerTypeChange={flower} onPotTypeChange={pot} />);
    fireEvent.click(screen.getByRole('button', { name: names[0][2] }));
    expect(pot).toHaveBeenCalledExactlyOnceWith('blue');
    expect(flower).not.toHaveBeenCalled();
    expect(screen.getAllByRole('button', { name: names[0][2] })).toHaveLength(1);
  });

  it('retains wraparound at the end of both existing palettes', () => {
    const flower = vi.fn(), pot = vi.fn();
    render(<FlowerDisplay {...base} flowerType="daisy" potType="gold" onFlowerTypeChange={flower} onPotTypeChange={pot} />);
    fireEvent.click(screen.getByRole('button', { name: names[0][1] }));
    fireEvent.click(screen.getByRole('button', { name: names[0][2] }));
    expect(flower).toHaveBeenCalledExactlyOnceWith('classic');
    expect(pot).toHaveBeenCalledExactlyOnceWith('terracotta');
  });

  it('does not add interactive controls to a display-only flower', () => {
    render(<FlowerDisplay {...base} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('exposes only the appearance change that is available', () => {
    render(<FlowerDisplay {...base} onPotTypeChange={vi.fn()} />);
    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(screen.getByRole('button', { name: names[0][2] })).toBeInTheDocument();
  });

  it.each([names[0], names[1]])('wires the actual game controls in %s', (language, flowerName, potName) => {
    localStorage.setItem('blomkampen.audioIntroSeen', '1');
    render(<MemoryRouter><HangmanGame forcedLanguage={language} customWords={[
      { word: 'SOL', hint: 'En stjärna.', category: 'Natur', difficulty: 'easy' },
    ]} /></MemoryRouter>);
    const flower = screen.getByRole('button', { name: flowerName });
    const pot = screen.getByRole('button', { name: potName });
    const petalColors = () => [...flower.parentElement!.querySelectorAll('div')].map(x => x.style.backgroundColor).filter(Boolean);
    const beforeFlower = petalColors();
    fireEvent.click(flower);
    expect(petalColors()).not.toEqual(beforeFlower);
    const rim = pot.previousElementSibling as HTMLElement;
    const beforePot = rim.style.backgroundColor;
    fireEvent.click(pot);
    expect(rim.style.backgroundColor).not.toBe(beforePot);
    expect(screen.getByRole('button', { name: 'X' })).not.toBeDisabled();
    localStorage.clear();
  });
});
