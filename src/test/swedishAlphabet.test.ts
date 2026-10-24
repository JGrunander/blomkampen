import {describe,it,expect} from 'vitest';
import {guessLetters} from '@/utils/gameLanguageRules';
describe('Swedish alphabet guesses',()=>{
 it('reveals accented E using the ordinary E key',()=>{
  const guessed=new Set(['C','A','F',...guessLetters('E','sv')]);
  expect([... 'CAFÉ'].every(letter=>guessed.has(letter))).toBe(true);
  expect(guessLetters('É','sv')).toEqual(['E','É']);
 });
 it('keeps Å, Ä and Ö distinct and does not relax other languages',()=>{
  expect(guessLetters('A','sv')).toEqual(['A']);
  expect(guessLetters('O','sv')).toEqual(['O']);
  expect(guessLetters('E','en')).toEqual(['E']);
  expect(guessLetters('E','es')).toEqual(['E']);
 });
});
