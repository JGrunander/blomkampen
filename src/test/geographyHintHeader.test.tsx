import {describe, it, expect, afterEach} from 'vitest';
import {render, screen, cleanup} from '@testing-library/react';
import HintCard from '@/components/HintCard';
import type {ContentLanguage} from '@/content/validation';

afterEach(cleanup);
describe('geography hint headings',()=>{
 const labels: Array<[ContentLanguage,string,string]>=[['sv','Land','Stad'],['en','Country','City'],['sr','Држава','Град'],['de','Land','Stadt'],['es','País','Ciudad'],['fr','Pays','Ville'],['zh-Hans','国家','城市'],['ja','国','都市'],['ko','나라','도시']];
 for(const [language,country,city] of labels) it('shows geographic labels in '+language,()=>{
  const view=render(<HintCard language={language} geoEntityId="country:DE" partOfSpeech="proper-noun" category="🌍 Europa" hint="Ledtråd"/>);
  expect(screen.getByText('('+country+')')).toBeTruthy();
  expect(screen.getByText('🌍 Europa').className).not.toContain('truncate');
  view.rerender(<HintCard language={language} geoEntityId="capital:SE" partOfSpeech="proper-noun" category="🌍 Norden" hint="Ledtråd"/>);
  expect(screen.getByText('('+city+')')).toBeTruthy();
 });
 it('retains grammar labels for ordinary words',()=>{
  render(<HintCard language="sv" partOfSpeech="proper-noun" category="Musik" hint="Ledtråd"/>);
  expect(screen.getByText('(Egennamn)')).toBeTruthy();
 });
});
