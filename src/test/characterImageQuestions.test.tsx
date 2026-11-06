import {describe,it,expect} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import CharacterPortrait,{portraitIds,portraitIdForEntry} from '@/components/CharacterPortrait';
import {canUseDragDrop,DRAG_ENABLED_CATEGORY_KEYS} from '@/utils/dragModePolicy';
import {sameExercise,equivalentEntry} from '@/content/exercises';
import type {ContentPackage} from '@/content/validation';
import {availableMediaIds} from '@/content/media';
import imageSource from '../../content/source/popculture-image-questions-2026-10-31.json';
import categoryMeta from '@/content/catalog/meta.json';
import type {ContentEntry} from '@/content/validation';

const languageCodes=['sv','en','sr','de','es','zh-Hans','ja','ko','fr'];
const entries=imageSource.entries as unknown as ContentEntry[];
const imageIds=[...new Set(entries.map(entry=>portraitIdForEntry(entry.entryId)!))];
describe('Generic picture clues for Disney, Pixar and PAW Patrol questions',()=>{
 it('contains 18 stable picture IDs and precisely one image-question peer per language',()=>{
  expect(imageIds).toHaveLength(18);
  expect(new Set(imageIds).size).toBe(18);
  for(const id of imageIds)expect(portraitIds).toContain(id);
  expect(entries).toHaveLength(162);
  const categoryIds=new Set(categoryMeta.categories.map(c=>c.id));
  for(const id of imageIds){
   expect(availableMediaIds).toContain('pop.character.'+id);
   for(const language of languageCodes){
    const entry=entries.find(e=>e.entryId===`pop.image.${id}.${language}`);
    expect(entry,`Missing picture question for ${id}/${language}`).toBeTruthy();
    expect(entry!.exerciseType).toBe('character-image');
    expect(entry!.requiredMediaId).toBe('pop.character.'+id);
    expect(categoryIds.has(entry!.categoryIds[0])).toBe(true);
    expect(entry!.hint.trim().length).toBeGreaterThan(2);
    expect(entry!.vagueHint?.trim().length).toBeGreaterThan(10);
    expect(entry!.difficulty).toMatch(/^(easy|hard)$/);
    expect(entry!.hint.toLocaleUpperCase()).not.toContain(entry!.displayWord.toLocaleUpperCase());
    expect(entry!.vagueHint?.toLocaleUpperCase()).not.toContain(entry!.displayWord.toLocaleUpperCase());
    expect(portraitIdForEntry(entry!.entryId)).toBe(id);
    if(['zh-Hans','ja','ko'].includes(language)){
     expect(entry!.answerUnits?.join('')).toBe(entry!.displayWord);
     if(language==='zh-Hans')expect(entry!.reading!.split(/\s+/)).toHaveLength([...entry!.displayWord].length);
    }
   }
  }
 });
 it('resolves the same image clue concept across all nine languages',()=>{
  const bank={entries,languageVariants:{},categories:[]} as unknown as ContentPackage;
  for(const id of imageIds){
   const source=entries.find(e=>e.entryId===`pop.image.${id}.sv`)!;
   for(const lang of languageCodes){
    const result=equivalentEntry(bank,source,lang as ContentEntry['language']);
    expect(result?.entryId).toBe(`pop.image.${id}.${lang}`);
    expect(sameExercise(source,result!)).toBe(true);
   }
  }
 });
 it('renders generic SVG clues without displaying or announcing the answer',()=>{
  for(const id of imageIds){
   const html=renderToStaticMarkup(<CharacterPortrait characterId={id}/>);
   expect(html).toContain('<svg');
   expect(html).toContain('aria-hidden="true"');
   expect(html).not.toContain(id.toUpperCase());
   expect(html.match(/<path/g)?.length??0).toBeGreaterThan(1);
  }
  expect(portraitIdForEntry('pop.char.simba.sv')).toBeUndefined();
  expect(portraitIdForEntry('legacy.sv.0001')).toBeUndefined();
 });
 it('allows drag/drop ONLY for Babblarna and the sign-language alphabet',()=>{
  expect(DRAG_ENABLED_CATEGORY_KEYS).toEqual(['Babblarna','Teckenspråk Alfabet']);
  for(const category of DRAG_ENABLED_CATEGORY_KEYS)expect(canUseDragDrop(category)).toBe(true);
  for(const category of [
   'Teckenspråk Vanliga','TemaSkola','PassarAlder1-3','DisneyLionKing',
   'PixarToyStory','PawPatrol','🌍 Europa','Hemma','Skola','Mat',
   '🦁 Disney – Lejonkungen','🚀 Pixar – Toy Story'
  ])expect(canUseDragDrop(category)).toBe(false);
 });
});


