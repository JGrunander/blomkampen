import {describe,it,expect} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import source from '../../content/source/popculture-image-questions-2026-10-31.json';
import {applyCharacterClues} from '../content/characterClues';
import {characterQuestionLabels} from '../content/characterQuestionLabels';
import {exerciseHint} from '../content/exercises';
import {formatCatalogHints} from '../content/hintOrthography';
import {transformHintData} from '../utils/hintTransformer';
import type {ContentEntry,ContentLanguage,ContentPackage} from '../content/validation';
import CharacterPortrait,{portraitIdForEntry} from '../components/CharacterPortrait';

const entries=source.entries as unknown as ContentEntry[];
// This historical source snapshot contains the original nine answer languages.
// Finnish is added through the current editorial review layer and is covered by
// the runtime/content tests instead of being expected inside the old source file.
const languages=[...new Set(entries.map(entry=>entry.language))] as ContentLanguage[];
const bank=(items:ContentEntry[])=>({entries:items,categories:[],languageVariants:{}} as unknown as ContentPackage);
describe('Generic pictures with independent multilingual character clues',()=>{
 it('replaces stale published clues without changing answers, input, levels or unrelated entries',()=>{
  const stale=entries.map(e=>({...e,hint:'OLD',vagueHint:'OLD INDIRECT'}));
  const unrelated={...stale[0],entryId:'teacher.custom.1'};
  const wrongKind={...stale[1],exerciseType:'vocabulary'};
  const wrongIdentity={...stale[2],conceptId:'different'};
  const original=bank([...stale,unrelated,wrongKind,wrongIdentity]);
  const updated=applyCharacterClues(original);
  for(let i=0;i<entries.length;i++){
   const {hint,vagueHint,...rest}=updated.entries[i];
   const {hint:oldHint,vagueHint:oldVague,...oldRest}=stale[i];
   expect(rest).toEqual(oldRest);
   expect(hint).toBe(entries[i].hint);
   expect(vagueHint).toBe(entries[i].vagueHint);
   expect(stale[i].hint).toBe('OLD');
  }
  expect(updated.entries.slice(-3)).toEqual([unrelated,wrongKind,wrongIdentity]);
  expect(applyCharacterClues(updated)).toEqual(updated);
 });
 it('selects native direct and indirect clues independently of every language in the source block',()=>{
  const published=formatCatalogHints(applyCharacterClues(bank(entries)));
  for(const entry of published.entries){
   for(const language of languages){
    const pair=exerciseHint(published,entry,language)!;
    const expected=published.entries.find(e=>e.conceptId===entry.conceptId&&e.language===language)!;
    expect(pair).toEqual({hint:expected.hint,vagueHint:expected.vagueHint});
    for(const level of ['easy','hard'] as const){
     const rendered=transformHintData(pair.hint,'category',entry.displayWord,level,language,pair.vagueHint);
     expect(rendered.hint).toBe(level==='easy'?expected.hint:expected.vagueHint);
     expect(rendered.hint.startsWith(characterQuestionLabels[language]+'\n')).toBe(true);
     expect(rendered.hint.split('\n')[1].trim()).not.toBe('');
    }
    expect(pair.hint).not.toBe(pair.vagueHint);
   }
  }
 });
 it('has no answer leaks in either native clue and renders generic SVG without embedded labels or external artwork',()=>{
  for(const entry of entries){
   for(const answer of entry.acceptedAnswers){
    expect(entry.hint.toLocaleLowerCase()).not.toContain(answer.toLocaleLowerCase());
    expect(entry.vagueHint!.toLocaleLowerCase()).not.toContain(answer.toLocaleLowerCase());
   }
   const id=portraitIdForEntry(entry.entryId)!;
   const svg=renderToStaticMarkup(<CharacterPortrait characterId={id}/>);
   expect(svg).toContain('aria-hidden="true"');
   expect(svg).not.toMatch(/<(?:text|title|desc|image)\b/);
   expect(svg).not.toContain('href=');
  }
 });
 it('intentionally shares the generic adult lion while keeping the two questions distinguishable',()=>{
  const draw=(characterId:'mufasa'|'scar')=>renderToStaticMarkup(<CharacterPortrait characterId={characterId}/>);
  expect(draw('mufasa')).toBe(draw('scar'));
  for(const language of languages){
   const father=entries.find(e=>e.entryId===`pop.image.mufasa.${language}`)!;
   const uncle=entries.find(e=>e.entryId===`pop.image.scar.${language}`)!;
   expect(father.hint).not.toBe(uncle.hint);
   expect(father.vagueHint).not.toBe(uncle.vagueHint);
  }
 });
});

