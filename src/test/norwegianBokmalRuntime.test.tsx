import {afterEach, expect, it, vi} from 'vitest';
import {cleanup, fireEvent, render, screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import HangmanGame from '@/components/HangmanGame';
import {buildingMedia} from '@/content/media';
import {portraitIdForEntry, portraitIdForMedia} from '@/components/CharacterPortrait';
import {publishedWords} from '@/content/runtime';
import {languageOption} from '@/content/languages';
import {gameTitles} from '@/content/gameLocale';
import {wordLevelLabels} from '@/utils/wordLevels';
import {wordMatchesFilter} from '@/utils/wordSelection';

vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
vi.mock('@/hooks/useLetterSounds', () => ({useLetterSounds: () => ({playCorrectSound: vi.fn(), playWrongSound: vi.fn()})}));
vi.mock('@/components/WordDisplay', () => ({default: (p: {word: string; guessedLetters: Set<string>}) =>
  <output data-testid="round-state">{p.word}:{[...p.guessedLetters].join('')}</output>}));

afterEach(() => { cleanup(); localStorage.clear(); });

it('registers Bokmål with the Norwegian flag and native level labels', () => {
  expect(languageOption('nb')).toMatchObject({countryCode: 'NO', name: 'Norsk bokmål'});
  expect(gameTitles.nb).toBe('BLOMSTERKAMPEN');
  expect(wordLevelLabels.nb).toEqual({easy: 'Lett', medium: 'Middels', hard: 'Vanskelig', all: 'Alle nivåer'});
});

const isGrammarExpansion = (word: {entryId?: string}) => word.entryId?.startsWith('nb.grammar.expansion.') === true;

it('publishes the 98 reviewed Bokmål grammar expansion entries once', () => {
  const expansion = publishedWords('nb').filter(isGrammarExpansion);
  expect(expansion).toHaveLength(98);
  expect(new Set(expansion.map(word => word.entryId)).size).toBe(98);
  expect(expansion.every(word => word.exerciseType === 'grammar-completion')).toBe(true);
});

it('preserves the original 1160 reviewed entries and their category and geography rules', () => {
  const words = publishedWords('nb').filter(word => !isGrammarExpansion(word));
  expect(words).toHaveLength(1160);
  expect(words.filter(word => wordMatchesFilter(word, {type: 'category', categoryKey: 'id:math-large'})).map(word => word.word).sort()).toEqual(['EN MILLION', 'HUNDRE', 'TUSEN']);
  expect(words.find(word => word.word === 'FLY')?.partOfSpeech).toBe('verb');
  expect(words.find(word => word.word === 'FLYGEMASKIN')?.partOfSpeech).toBe('noun');
  const expressions = words.filter(word => wordMatchesFilter(word, {type: 'category', categoryKey: 'id:french-expressions'})).map(word => word.word);
  expect(expressions).toHaveLength(38);
  expect(expressions).toEqual(expect.arrayContaining(['T-SKJORTE', 'BARNEBOK', 'SOLBESKYTTELSE', 'TOER']));
  const counts = words.reduce<Record<string, number>>((all, word) => {
    const key = word.categoryIds?.[0] ?? '';
    all[key] = (all[key] ?? 0) + 1;
    return all;
  }, {});
  expect(counts['legacy-48c3b6677469646572']).toBe(30);
  expect(words.find(word => word.word === 'SKJÆRE')?.partOfSpeech).toBe('noun');
  expect(words.find(word => word.word === 'BOKHYLLE')?.categoryIds).toContain('legacy-53616b6572');
  expect(words.find(word => word.word === 'SKINKE')?.categoryIds).toContain('legacy-48c3b6677469646572');
  expect(counts.properties).toBe(56);
  expect(words.find(word => word.word === 'LETT')?.partOfSpeech).toBe('adjective');
  expect(words.find(word => word.word === 'GÅ')?.partOfSpeech).toBe('verb');
  expect(counts['math-cardinals']).toBe(22);
  const tree = words.find(word => word.entryId === 'legacy.sv.0144.nb');
  expect(tree?.word).toBe('ET TRE');
  expect(tree?.partOfSpeech).toBe('noun');
  expect(words.filter(word => word.word === 'TRE').map(word => word.entryId)).toEqual(['math.cardinal.3.sv.nb']);
  expect(counts['math-tens']).toBe(7);
  expect(counts['math-ordinals']).toBe(15);
  expect(Object.values(counts).sort((a, b) => a - b)).toEqual([1, 3, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 10, 10, 10, 10, 10, 10, 12, 15, 15, 22, 24, 26, 26, 27, 28, 28, 30, 35, 37, 40, 42, 44, 55, 56, 56, 72, 80, 80, 80, 102]);
  expect(words.every(word => word.hint && word.vagueHint && word.hint !== word.vagueHint)).toBe(true);
  const nordic = words.filter(word => word.categoryIds?.includes('legacy-536b616e64696e617669656e'));
  expect(nordic.map(word => word.geoEntityId).sort()).toEqual(['capital:DK', 'capital:FI', 'capital:IS', 'capital:NO', 'capital:SE', 'country:DK', 'country:FI', 'country:IS', 'country:NO', 'country:SE']);
  const worldCountries = words.filter(word => /^legacy\.sv\.04(?:0[2-9]|1[0-9]|2[0-5])\.nb$/.test(word.entryId ?? ''));
  expect(worldCountries).toHaveLength(24);
  expect(worldCountries.every(word => word.geoEntityId?.startsWith('country:'))).toBe(true);
  expect(worldCountries.find(word => word.word === 'ENGLAND')?.geoEntityId).toBe('country:GB-ENG');
  const geographyExpansion = words.filter(word => word.entryId?.startsWith('geo.'));
  expect(geographyExpansion).toHaveLength(125);
  expect(geographyExpansion.every(word => !!word.geoEntityId)).toBe(true);
  expect(new Set(geographyExpansion.filter(word => ['PRETORIA', 'KAPSTADEN', 'BLOEMFONTEIN'].includes(word.word)).map(word => word.geoEntityId)).size).toBe(3);
  expect(geographyExpansion.find(word => word.word === 'STORBRITANNIA')?.geoEntityId).toBe('country:GB');
  expect(words.find(word => word.word === 'LUXEMBOURG BY')?.geoEntityId).toBe('capital:LU');
  expect(words.find(word => word.word === 'SAN MARINO BY')?.geoEntityId).toBe('capital:SM');
  const babblarna = words.filter(word => wordMatchesFilter(word, {type: 'category', categoryKey: 'Babblarna'}));
  expect(babblarna.map(word => word.word).sort()).toEqual(['BABBA', 'BIBBI', 'BOBBO', 'DADDA', 'DIDDI', 'DODDO']);
  expect(babblarna.every(word => word.difficulty === 'easy')).toBe(true);
  const buildings = words.filter(word => wordMatchesFilter(word, {type: 'category', categoryKey: 'id:famous-buildings'}));
  expect(buildings).toHaveLength(55);
  expect(buildings.every(word => word.exerciseType === 'building-image' && !!buildingMedia[word.entryId!.replace(/\.[^.]+$/, '')])).toBe(true);
  const popularCulture = words.filter(word => word.entryId?.startsWith('pop.') || word.categoryIds?.some(id => ['legacy-4861727279506f74746572', 'legacy-46726f7374'].includes(id)));
  expect(popularCulture).toHaveLength(80);
  const pictureQuestions = popularCulture.filter(word => word.exerciseType === 'character-image');
  expect(pictureQuestions).toHaveLength(34);
  const sharedPictures = popularCulture.filter(word => word.exerciseType === 'vocabulary' && portraitIdForMedia(word.requiredMediaId));
  expect(sharedPictures).toHaveLength(9);
  expect(sharedPictures.find(word => word.word === 'SIMBA')?.requiredMediaId).toBe('pop.character.simba');
  expect(pictureQuestions.every(word => !!portraitIdForEntry(word.entryId))).toBe(true);
  expect(popularCulture.filter(word => wordMatchesFilter(word, {type: 'category', categoryKey: 'id:pop-music'}))).toHaveLength(10);
  expect(words.filter(word => !wordMatchesFilter(word, {type: 'all'}))).toEqual(words.filter(word => word.word === 'LEGO' || nordic.includes(word) || worldCountries.includes(word) || geographyExpansion.includes(word) || popularCulture.includes(word) || babblarna.includes(word) || buildings.includes(word)));
  expect(words.filter(word => !wordMatchesFilter(word, {type: 'all', includeThemes: true}))).toEqual(babblarna);
  for (const categoryId of Object.keys(counts)) {
    const expected = words.filter(word => word.categoryIds?.includes(categoryId));
    expect(words.filter(word => wordMatchesFilter(word, {type: 'category', categoryKey: `id:${categoryId}`}))).toEqual(expected);
  }
});

it('renders a Bokmål round and accepts the extended Bokmål letters in both keyboard layouts', () => {
  localStorage.setItem('blomkampen.audioIntroSeen', '1');
  render(<MemoryRouter><HangmanGame forcedLanguage="nb" customWords={[{
    word: 'SACRÉ-CŒUR', hint: 'Basilikaen på Montmartre.', vagueHint: 'Den har hvite kupler.', category: 'Kjente byggverk', difficulty: 'easy',
  }]} /></MemoryRouter>);
  expect(screen.getByTestId('round-state')).toHaveTextContent('SACRÉ-CŒUR:');
  const letters = ['Æ', 'Ø', 'Å', 'É', 'Ö', 'Œ'];
  for (const letter of letters) expect(screen.getByRole('button', {name: letter})).toBeTruthy();
  fireEvent.click(screen.getByRole('button', {name: /ABCD/}));
  for (const letter of letters) expect(screen.getByRole('button', {name: letter})).toBeTruthy();
  fireEvent.click(screen.getByRole('button', {name: 'Œ'}));
  expect(screen.getByTestId('round-state')).toHaveTextContent('SACRÉ-CŒUR:Œ');
});

it('starts a built-in Bokmål round', () => {
  localStorage.setItem('blomkampen.audioIntroSeen', '1');
  render(<MemoryRouter><HangmanGame forcedLanguage="nb" /></MemoryRouter>);
  expect(screen.getByTestId('round-state').textContent).toMatch(/.+:/);
}, 25_000);
