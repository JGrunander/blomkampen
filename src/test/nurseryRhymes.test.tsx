import {describe,it,expect,afterEach} from 'vitest';
import {render,cleanup,screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import HintCard from '@/components/HintCard';
import {publishedWords,publishedCatalog} from '@/content/runtime';
import {buildCategoryMenu} from '@/content/categoryMenu';
import {scriptKeys} from '@/components/CharacterInput';
import {alphabetFor} from '@/utils/gameLanguageRules';
import {mainGameWordFilter,wordMatchesFilter} from '@/utils/wordSelection';
import source from '../../content/source/nursery-main-game-2026-10-31.json';
import type {ContentEntry,ContentLanguage} from '@/content/validation';

const entries=source.entries as unknown as ContentEntry[];
const languages:ContentLanguage[]=['sv','en','sr','de','es','zh-Hans','ja','ko','fr','fi','nb','da'];
const sourceLanguages:ContentLanguage[]=['sv','en','sr','de','es','zh-Hans','ja','ko','fr'];
afterEach(cleanup);

describe('Barnvisor in the ordinary Blomkampen word game',()=>{
 it('uses exactly one selectable Music category across all twelve languages',()=>{
  const categoryId='legacy-4261726e7669736f72';
  for(const language of languages){
   const category=buildCategoryMenu(language).music.filter(c=>c.id===categoryId);
   expect(category).toHaveLength(1);
   const words=publishedWords(language);
   const selected=words.filter(w=>wordMatchesFilter(w,category[0].filter));
   const lyricRounds=words.filter(w=>w.exerciseType==='nursery-lyric'&&w.categoryIds?.includes(categoryId));
   expect(lyricRounds.length).toBeGreaterThan(0);
   expect(selected).toEqual(lyricRounds);
   for (const word of selected) {
    expect(word.exerciseType).toBe('nursery-lyric');
    expect(wordMatchesFilter(word,{type:'category',categoryKey:'shuffle-themes'})).toBe(true);
   }
   for (const includeThemes of [false, true]) {
    const allWords=words.filter(w=>wordMatchesFilter(w,mainGameWordFilter({type:'all',includeThemes})));
    expect(allWords.some(w=>w.exerciseType==='nursery-lyric'||w.categoryIds?.includes(categoryId))).toBe(false);
   }
   for(const songWord of entries.filter(e=>e.language===language)){
    expect(selected.some(w=>w.entryId===songWord.entryId)).toBe(true);
   }
  }
 },60000);
 it('has 36 distinct playable word prompts from 18 local songs; no missing lines or answer leaks',()=>{
  expect(entries).toHaveLength(36);
  expect(new Set(entries.map(e=>e.entryId)).size).toBe(36);
  expect(new Set(entries.map(e=>e.lyricSongTitle+'|'+e.language)).size).toBe(18);
  for(const language of sourceLanguages)expect(entries.filter(e=>e.language===language)).toHaveLength(4);
  for(const entry of entries){
   expect(entry.categoryIds).toEqual(['legacy-4261726e7669736f72']);
   expect(entry.exerciseType).toBe('nursery-lyric');
   expect(entry.hint.trim()).not.toBe('');
   expect(entry.vagueHint?.trim()).not.toBe('');
   expect(entry.hint).not.toBe(entry.vagueHint);
   expect(entry.lyricPrompt).toContain('＿');
   expect(entry.lyricPrompt!.normalize('NFC').toLocaleUpperCase())
      .not.toContain(entry.acceptedAnswers[0].normalize('NFC').toLocaleUpperCase());
   expect(['easy','hard']).toContain(entry.difficulty);
   const persisted=publishedCatalog.entries.find(e=>e.entryId===entry.entryId);
   expect(persisted).toBeDefined();
   const round=publishedWords(entry.language).find(w=>w.entryId===entry.entryId)!;
   expect(round.word).toBe(entry.acceptedAnswers[0].toLocaleUpperCase());
   expect(round.lyricPrompt).toBe(entry.lyricPrompt);
   expect(round.lyricSongTitle).toBe(entry.lyricSongTitle);
   const keys=['zh-Hans','ja','ko'].includes(entry.language)
      ?scriptKeys(entry.language,'alphabetical',[...round.word])
      :[...alphabetFor(entry.language)];
   for(const letter of [...round.word].filter(c=>/\p{L}/u.test(c))){
    expect(keys,`${entry.entryId}: unavailable ${letter}`).toContain(letter);
   }
  }
 });
 it('shows the masked lyric line in the existing hint card, even when hints are hidden',()=>{
  render(<MemoryRouter><HintCard
   language="sv" lyricLanguage="sv" lyricSongTitle="Bä, bä, vita lamm"
   lyricPrompt="har du någon ＿＿＿?" hint="Det mjuka materialet från får."
   category="🎵 Barnvisor" showHint={false}
  /></MemoryRouter>);
  expect(screen.getByTestId('nursery-lyric-context')).toHaveTextContent('Bä, bä, vita lamm');
  expect(screen.getByTestId('nursery-missing-line')).toHaveTextContent('har du någon ＿＿＿?');
  expect(screen.queryByText('Det mjuka materialet från får.')).not.toBeInTheDocument();
 });
});
