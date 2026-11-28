import {renderToStaticMarkup} from 'react-dom/server';
import {useState} from 'react';
import {cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {afterEach,describe,it,expect,vi} from 'vitest';
import HintLanguageSelector from '../components/HintLanguageSelector';
import HintCard from '../components/HintCard';
import LanguageSelector from '../components/LanguageSelector';
import LanguageFlagSelector from '../components/LanguageFlagSelector';
import CrayonFlag from '../components/CrayonFlag';
import {languageOptions} from '../content/languages';
import {ICELANDIC_ORDINARY_ACTIVATION} from '../content/icelandicOrdinaryActivation';
import {ICELANDIC_ORDINARY_START_BANK} from '../content/icelandicOrdinaryStartBank';
import {type IcelandicOrdinaryWiringReview} from '../content/icelandicOrdinaryWiring';
import frozenWords from '../content/icelandicOrdinaryStartBankWords.json';
import * as speech from '../utils/speechHelper';

afterEach(() => {
 cleanup();
 vi.restoreAllMocks();
});

describe('independent word and clue flag styles',()=>{
 for(const language of languageOptions)it(`${language.code} uses crayon only for the clue selector`,()=>{
  const hint=renderToStaticMarkup(<HintLanguageSelector hintLanguage={language.code} onHintLanguageChange={()=>{}}/>);
  const word=renderToStaticMarkup(<LanguageFlagSelector language={language.code} onChange={()=>{}} label="Ord på:"/>);
  expect(hint).toContain('fractalNoise');
  expect(hint).toContain(`/flags/${language.countryCode.toLowerCase()}.svg`);
  expect(hint).toContain(language.name);
  expect(word).not.toContain('fractalNoise');
  expect(word).toContain('data-word-flag="pole"');
  expect(word).toContain('data-flag-design="waving-cartoon"');
  expect(word).toContain('width:1.8rem;height:1.35rem');
  expect(hint).toContain('width:1.6rem;height:1.2rem');
  expect(word).toContain(`/flags/${language.countryCode.toLowerCase()}.svg`);
  expect(hint).not.toContain('data-word-flag="pole"');
 });
 it('supports queued country flags without adding selectable languages',()=>{
  for(const countryCode of ['IS','IT','UA','US','CA','AU'])expect(renderToStaticMarkup(<CrayonFlag countryCode={countryCode}/>)).toContain(`/flags/${countryCode.toLowerCase()}.svg`);
  expect(languageOptions).toHaveLength(12);
 });
});

const total = ICELANDIC_ORDINARY_START_BANK.counts.total;
const testContent = {
 languageVariants: {is: ICELANDIC_ORDINARY_ACTIVATION},
 entries: frozenWords.map(([entryId, answer]) => ({
  entryId, language: 'is', exerciseType: 'vocabulary', reviewStatus: 'published',
  acceptedAnswers: [answer],
 })),
};
const testReview: IcelandicOrdinaryWiringReview = {
 startBank: {
  selectionDigest: ICELANDIC_ORDINARY_START_BANK.selectionDigest,
  selectedVocabulary: total, independentlyAcceptedVocabulary: total,
  directHintsAccepted: total, vagueHintsAccepted: total,
  acceptedAnswersAccepted: total, voiceAndPronunciationAccepted: total,
 },
 menus: {wordOptionAccepted: true, clueOptionAccepted: true},
 input: {alphabetAccepted: true, acceptedAnswersAccepted: true},
 clues: {
  icelandicWordsWithSwedishCluesAccepted: true,
  swedishWordsWithIcelandicCluesAccepted: true,
  directAndVagueAccepted: true,
 },
 speech: {voiceAndPronunciationAccepted: true},
 devices: {mobileAccepted: true, ipadAccepted: true, desktopAccepted: true},
};

function TestSelectors({content = testContent, review = testReview, selected = false}: {
 content?: typeof testContent; review?: IcelandicOrdinaryWiringReview; selected?: boolean;
}) {
 const [wordSelected, selectWord] = useState(selected);
 const [hintSelected, selectHint] = useState(selected);
 return <>
  <LanguageSelector language="sv" onLanguageChange={() => selectWord(false)}
   icelandic={{content, review, selected: wordSelected, onSelect: () => selectWord(true)}} />
  <HintCard hint={hintSelected ? 'Íslensk vísbending' : 'En ledtråd'} hintLanguage="sv" onHintLanguageChange={() => selectHint(false)}
   icelandicHintMenu={{content, review, selected: hintSelected, onSelect: () => selectHint(true)}} />
 </>;
}

describe('Icelandic language menus with a complete test-only bank', () => {
 it('reads the actual clue card in the selected clue language independently of the word language', () => {
  const speak = vi.spyOn(speech, 'speakText').mockResolvedValue('spoken');
  render(<TestSelectors />);
  const listen = () => fireEvent.click(screen.getByRole('button', {name: 'Hör ledtråden'}));
  fireEvent.click(screen.getByRole('button', {name: /Ord på: Svenska/}));
  fireEvent.click(screen.getByRole('button', {name: 'Íslenska'}));
  listen();
  expect(speak).toHaveBeenLastCalledWith('En ledtråd', 'sv');
  fireEvent.click(screen.getByRole('button', {name: /Ledtråd på: Svenska/}));
  fireEvent.click(screen.getByRole('button', {name: 'Íslenska'}));
  expect(screen.getByText('Íslensk vísbending')).toHaveAttribute('lang', 'is');
  listen();
  expect(speak).toHaveBeenLastCalledWith('Íslensk vísbending', 'is');
 });

 it.each([
  ['the catalogue is missing a frozen ID', {...testContent, entries: testContent.entries.slice(0, -1)}, testReview],
  ['the clue menu review is incomplete', testContent, {...testReview, menus: {...testReview.menus, clueOptionAccepted: false}}],
 ] as const)('keeps Icelandic out of both menus when %s', (_, content, review) => {
  render(<TestSelectors content={content} review={review} selected />);
  for (const name of [/Ord på: Svenska/, /Ledtråd på: Svenska/]) {
   const trigger = screen.getByRole('button', {name});
   fireEvent.click(trigger);
   expect(screen.getByRole('button', {name: 'Svenska'})).toBeInTheDocument();
   expect(screen.queryByRole('button', {name: 'Íslenska'})).not.toBeInTheDocument();
   fireEvent.click(trigger);
  }
 });

 it('offers the same flag and visible name in both menus and changes the selections independently', () => {
  render(<TestSelectors />);
  fireEvent.click(screen.getByRole('button', {name: /Ord på: Svenska/}));
  const wordOption = screen.getByRole('button', {name: 'Íslenska'});
  expect(within(wordOption).getByText('Íslenska', {selector: 'span'})).toBeVisible();
  expect(wordOption.querySelector('image')).toHaveAttribute('href', '/flags/is.svg');
  fireEvent.click(wordOption);
  const wordTrigger = screen.getByRole('button', {name: /Ord på: Íslenska/});
  expect(within(wordTrigger).getByText('Íslenska', {selector: 'span'})).not.toHaveClass('sr-only');
  expect(wordTrigger.querySelector('image')).toHaveAttribute('href', '/flags/is.svg');

  fireEvent.click(screen.getByRole('button', {name: /Ledtråd på: Svenska/}));
  const hintOption = screen.getByRole('button', {name: 'Íslenska'});
  expect(within(hintOption).getByText('Íslenska', {selector: 'span'})).toBeVisible();
  expect(hintOption.querySelector('image')).toHaveAttribute('href', '/flags/is.svg');
  fireEvent.click(hintOption);
  const hintTrigger = screen.getByRole('button', {name: /Ledtråd på: Íslenska/});
  expect(within(hintTrigger).getByText('Íslenska', {selector: 'span'})).not.toHaveClass('sr-only');
  expect(hintTrigger.querySelector('image')).toHaveAttribute('href', '/flags/is.svg');

  fireEvent.click(wordTrigger);
  fireEvent.click(screen.getByRole('button', {name: 'Svenska'}));
  expect(screen.getByRole('button', {name: /Ord på: Svenska/})).toBeInTheDocument();
  expect(screen.getByRole('button', {name: /Ledtråd på: Íslenska/})).toBeInTheDocument();
 });
});

