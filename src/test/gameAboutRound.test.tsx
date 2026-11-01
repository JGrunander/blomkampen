import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import HangmanGame from '@/components/HangmanGame';
vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
vi.mock('@/hooks/useLetterSounds', () => ({ useLetterSounds: () => ({ playLetter: vi.fn(), playCorrectSound: vi.fn(), playWrongSound: vi.fn(), playWin: vi.fn(), playLose: vi.fn(), speakWord: vi.fn(), playLetterSound: vi.fn() }) }));
vi.mock('@/components/WordDisplay', () => ({default: (p: {word: string; guessedLetters: Set<string>}) => <output data-testid="round-state">{p.word}:{[...p.guessedLetters].join('')}</output>}));
afterEach(() => { cleanup(); localStorage.clear(); });
it('keeps the current word and guesses and ignores typing while reading', () => {
 localStorage.setItem('blomkampen.audioIntroSeen', '1');
 render(<MemoryRouter><HangmanGame forcedLanguage="sv" customWords={[{word:'KATT',hint:'Ett djur',vagueHint:'Kan spinna',category:'Djur',difficulty:'easy'}]} /></MemoryRouter>);
 fireEvent.keyDown(window, {key:'k'});
 expect(screen.getByTestId('round-state')).toHaveTextContent('KATT:K');
 fireEvent.click(screen.getByRole('button', {name:'Om Blomkampen'}));
 fireEvent.keyDown(window, {key:'a'});
 expect(screen.getByTestId('round-state')).toHaveTextContent('KATT:K');
 fireEvent.click(screen.getAllByRole('button', {name:'Tillbaka till spelet'})[1]);
 expect(screen.getByTestId('round-state')).toHaveTextContent('KATT:K');
 fireEvent.keyDown(window, {key:'a'});
 expect(screen.getByTestId('round-state')).toHaveTextContent('KATT:KA');
});

it('keeps the magnifying glass connected to page size settings', () => {
 localStorage.setItem('blomkampen.audioIntroSeen', '1');
 render(<MemoryRouter><HangmanGame forcedLanguage="sv" customWords={[{word:'KATT',hint:'Ett djur',vagueHint:'Kan spinna',category:'Djur',difficulty:'easy'}]} /></MemoryRouter>);
 const sizeTrigger=document.querySelector<HTMLButtonElement>('.title-size-trigger-left')!;
 expect(sizeTrigger.querySelector('.size-magnifier svg')).toBeTruthy();
 if(sizeTrigger.getAttribute('aria-expanded')==='true') fireEvent.click(sizeTrigger);
 fireEvent.click(sizeTrigger);
 expect(sizeTrigger).toHaveAttribute('aria-expanded','true');
 fireEvent.click(screen.getByRole('button',{name:'Helsida'}));
 const slider=screen.getByRole('slider');
 fireEvent.change(slider,{target:{value:'110'}});
 expect(document.querySelector('.game-content')).toHaveStyle({transform:'scale(1.1)'});
 expect(screen.getByTestId('round-state')).toHaveTextContent('KATT:');
 expect(screen.queryByRole('dialog')).toBeNull();
});
