import {describe,it,expect} from 'vitest';
import {catalog} from '@/content/catalog';
import {SWEDISH_HAND_ALPHABET,handAlphabetCell,handAlphabetMediaIds} from '@/content/handAlphabet';
import {availableMediaIds} from '@/content/media';
describe('photo-referenced Swedish hand alphabet',()=>{
 it('maps exactly 29 letters to distinct atlas cells',()=>{
  const cells=SWEDISH_HAND_ALPHABET.map(letter=>handAlphabetCell(letter)!);
  expect(cells).toHaveLength(29);
  expect(new Set(cells.map(c=>c.x+':'+c.y)).size).toBe(29);
  for(const c of cells){expect(c.width).toBeGreaterThan(0);expect(c.height).toBeGreaterThan(0);expect(c.maskX).toBeGreaterThan(c.x);}
  expect(handAlphabetCell('É')).toBeNull();
  expect(handAlphabetCell('Å')?.y).toBe(handAlphabetCell('Ö')?.y);
 });
 it('retains all 29 Swedish letters in each of the nine existing source-language copies',()=>{
  const entries=catalog.entries.filter(e=>e.exerciseType==='swedish-fingerspelling');
  // Later languages add localized clue support to these Swedish exercises;
  // registering a language does not create another sign-language copy.
  const sourceLanguages=['sv','en','sr','de','es','zh-Hans','ja','ko','fr'];
  expect([...new Set(entries.map(e=>e.language))].sort()).toEqual([...sourceLanguages].sort());
  expect(entries).toHaveLength(29*sourceLanguages.length);
  for(const language of sourceLanguages){
   const letters=entries.filter(e=>e.language===language).map(e=>e.acceptedAnswers[0]);
   expect([...letters].sort()).toEqual([...SWEDISH_HAND_ALPHABET].sort());
  }
  for(const e of entries){expect(e.inputAlphabetId).toBe('sv');expect(e.requiredMediaId).toBe('sv-handalphabet.'+e.acceptedAnswers[0]);expect(e.hint).not.toContain('Bokstaven '+e.acceptedAnswers[0]);}
  for(const id of handAlphabetMediaIds)expect(availableMediaIds).toContain(id);
  expect(catalog.entries.filter(e=>e.exerciseType==='swedish-sign').every(e=>e.reviewStatus==='published')).toBe(true);
 });
});
