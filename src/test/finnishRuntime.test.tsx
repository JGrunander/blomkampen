import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import HintCard from '@/components/HintCard';
import HangmanGame from '@/components/HangmanGame';
import { teacherText } from '@/content/teacherLocale';
import { teacherInfo } from '@/content/aboutTeacher';
vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
vi.mock('@/hooks/useLetterSounds', () => ({ useLetterSounds: () => ({ playCorrectSound: vi.fn(), playWrongSound: vi.fn() }) }));
vi.mock('@/components/WordDisplay', () => ({default: (p: {word: string; guessedLetters: Set<string>}) => <output data-testid="round-state">{p.word}:{[...p.guessedLetters].join('')}</output>}));
afterEach(() => { cleanup(); localStorage.clear(); });
it('renders a Finnish round and accepts Ä and Ö on screen', () => {
 localStorage.setItem('blomkampen.audioIntroSeen', '1');
 render(<MemoryRouter><HangmanGame forcedLanguage="fi" customWords={[{word:'YÖ',hint:'Pimeä vuorokaudenaika.',category:'Aika',difficulty:'easy'}]} /></MemoryRouter>);
 expect(screen.getByTestId('round-state')).toHaveTextContent('YÖ:');
 expect(screen.getByRole('button', {name:'Ä', exact:true})).toBeTruthy();
 fireEvent.click(screen.getByRole('button', {name:'Ö', exact:true}));
 expect(screen.getByTestId('round-state')).toHaveTextContent('YÖ:Ö');
});
it('renders Finnish country questions', () => {
 render(<MemoryRouter><HangmanGame forcedLanguage="fi" customWords={[{word:'SUOMI',hint:'Pohjoinen maa.',category:'Eurooppa',difficulty:'easy',geoEntityId:'country:FI'}]} /></MemoryRouter>);
 expect(document.querySelector('.game-content')).toBeTruthy();
 cleanup();
 render(<HintCard language="fi" geoEntityId="country:FI" hint="Pohjoinen maa." />);
 expect(screen.getByText('(Maa)')).toBeTruthy();
});
it('supplies readable teacher UI for Finnish', () => {
 expect(teacherText('fi','title')).toBeTruthy();
 const info=teacherInfo('fi');
 expect(info.title).toBeTruthy();
 expect(info.sections.every(section=>section.every(Boolean))).toBe(true);
});

it('starts a built-in Finnish round', () => {
 render(<MemoryRouter><HangmanGame forcedLanguage="fi" /></MemoryRouter>);
 expect(screen.getByTestId("round-state").textContent).toMatch(/.+:/);
});
