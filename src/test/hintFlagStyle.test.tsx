import {renderToStaticMarkup} from 'react-dom/server';
import {describe,it,expect} from 'vitest';
import HintLanguageSelector from '../components/HintLanguageSelector';
import LanguageFlagSelector from '../components/LanguageFlagSelector';
import CrayonFlag from '../components/CrayonFlag';
import {languageOptions} from '../content/languages';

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
  // The word flag's SVG box is exactly 20% larger than the clue flag's.
  expect(word).toContain('width:2.4em;height:1.8em');
  expect(hint).toContain('width:2em;height:1.5em');
  expect(word).toContain(`/flags/${language.countryCode.toLowerCase()}.svg`);
  expect(hint).not.toContain('data-word-flag="pole"');
 });
 it('supports queued country flags without adding selectable languages',()=>{
  for(const countryCode of ['IS','IT','UA','US','CA','AU'])expect(renderToStaticMarkup(<CrayonFlag countryCode={countryCode}/>)).toContain(`/flags/${countryCode.toLowerCase()}.svg`);
  expect(languageOptions).toHaveLength(12);
 });
});

