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
 it('retains the same Swedish alphabet in all nine UI languages',()=>{
  const entries=catalog.entries.filter(e=>e.exerciseType==='swedish-fingerspelling');
  expect(entries).toHaveLength(29*Object.keys(catalog.languageVariants).length);
  for(const e of entries){expect(e.inputAlphabetId).toBe('sv');expect(e.requiredMediaId).toBe('sv-handalphabet.'+e.acceptedAnswers[0]);expect(e.hint).not.toContain('Bokstaven '+e.acceptedAnswers[0]);}
  for(const id of handAlphabetMediaIds)expect(availableMediaIds).toContain(id);
  expect(catalog.entries.filter(e=>e.exerciseType==='swedish-sign').every(e=>e.reviewStatus==='published')).toBe(true);
 });
});
