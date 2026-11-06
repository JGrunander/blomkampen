import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import HintCard from '@/components/HintCard';
import HangmanGame from '@/components/HangmanGame';
import { teacherText } from '@/content/teacherLocale';
import { teacherInfo } from '@/content/aboutTeacher';
import { publishedWords } from '@/content/runtime';
import { wordMatchesFilter } from '@/utils/wordSelection';
import { buildCategoryMenu } from '@/content/categoryMenu';
vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
vi.mock('@/hooks/useLetterSounds', () => ({ useLetterSounds: () => ({ playCorrectSound: vi.fn(), playWrongSound: vi.fn() }) }));
vi.mock('@/components/WordDisplay', () => ({default: (p: {word: string; guessedLetters: Set<string>; keepTogether?: boolean}) =>
 <output data-testid="round-state" data-fit={p.keepTogether ? 'true' : 'false'}>{p.word}:{[...p.guessedLetters].join('')}</output>}));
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
it('fits long Finnish answers into one responsive answer row', () => {
 const word='ASTERIX JA OBELIX PÄÄLLIKÖIDEN TAISTELU';
 render(<MemoryRouter><HangmanGame forcedLanguage="fi" customWords={[{
  word,
  hint:'Pitkä suomalainen ohjelman nimi.',
  category:'Sarjat',
  difficulty:'hard',
 }]} /></MemoryRouter>);
 expect(screen.getByTestId('round-state')).toHaveAttribute('data-fit','true');
 for (const letter of new Set([...word].filter(character => /\p{L}/u.test(character)))) {
  expect(screen.getByRole('button',{name:letter,exact:true})).toBeTruthy();
 }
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

it('keeps the six Finnish Babblarna rounds in their separate easy category', () => {
 const words = publishedWords('fi').filter(word => wordMatchesFilter(word, {type:'category', categoryKey:'Babblarna'}));
 expect(words.map(word => word.word).sort()).toEqual(['BABBA','BIBBI','BOBBO','DADDA','DIDDI','DODDO']);
 for (const word of words) {
  expect(word.difficulty).toBe('easy');
  expect(wordMatchesFilter(word, {type:'all', includeThemes:true})).toBe(false);
 }
});

it('keeps all ten Finnish Harry Potter rounds in the optional theme pool', () => {
 const words = publishedWords('fi').filter(word => wordMatchesFilter(word, {
  type:'category', categoryKey:'id:legacy-4861727279506f74746572',
 }));
 expect(words).toHaveLength(10);
 expect(words.map(word => word.word)).toEqual(expect.arrayContaining(['KALKAROS','HUISPAUS','TYLYPAHKA']));
 for (const word of words) {
  expect(wordMatchesFilter(word, {type:'all'})).toBe(false);
  expect(wordMatchesFilter(word, {type:'all', includeThemes:true})).toBe(true);
 }
});

it('keeps Finnish Frozen questions in the optional theme pool', () => {
 const words = publishedWords('fi').filter(word => wordMatchesFilter(word, {
  type:'category', categoryKey:'id:legacy-46726f7374',
 }));
 expect(words).toHaveLength(10);
 expect(words.map(word => word.word)).toEqual(expect.arrayContaining(['ELSA','LUMIUKKO','KIVIPEIKKO']));
 for (const word of words) {
  expect(wordMatchesFilter(word, {type:'all'})).toBe(false);
  expect(wordMatchesFilter(word, {type:'all', includeThemes:true})).toBe(true);
 }
});

it('selects four Finnish single-word song gaps in the existing music category', () => {
 const categories = buildCategoryMenu('fi').music.filter(category => category.id === 'legacy-4261726e7669736f72');
 expect(categories).toHaveLength(1);
 const songs = publishedWords('fi').filter(word => wordMatchesFilter(word, categories[0].filter));
 expect(new Set(songs.map(word => word.word))).toEqual(new Set(['HYÖRII','HYPPELE','JÄNÖNEN','LAPSET']));
 expect(songs).toHaveLength(4);
 for (const word of songs) {
  expect(word.exerciseType).toBe('nursery-lyric');
  expect(word.lyricPrompt?.match(/＿+/gu)).toHaveLength(1);
  expect(word.lyricPrompt?.toLocaleUpperCase('fi')).not.toContain(word.word);
  expect(wordMatchesFilter(word, {type:'all'})).toBe(true);
 }
});

it('keeps archived Finnish nursery vocabulary separate from playable song gaps', () => {
 const words = publishedWords('fi');
 const archived = words.filter(word => word.entryId?.startsWith('sync.fi.nursery.monastic-brother') ||
  ['legacy.sv.0447.fi','legacy.sv.0453.fi','legacy.sv.0457.fi','legacy.sv.0460.fi'].includes(word.entryId ?? ''));
 expect(archived).toHaveLength(5);
 for (const word of archived) {
  expect(wordMatchesFilter(word, {type:'category',categoryKey:'Barnvisor'})).toBe(false);
  expect(wordMatchesFilter(word, {type:'all',includeThemes:true})).toBe(false);
 }
});

