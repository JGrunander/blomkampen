import React from 'react';
import {render,cleanup,screen,fireEvent} from '@testing-library/react';
import {afterEach,describe,it,expect,vi} from 'vitest';
vi.mock('@/components/ScriptKeyboard',()=>({default:()=>null}));
import Keyboard from '@/components/Keyboard';
import {alphabetFor} from '@/utils/gameLanguageRules';
afterEach(cleanup);
describe('alphabet rows',()=>{
for(const language of ['sv','en','sr','de','es','fr','ja','ko','zh-Hans'] as const) for(const rowCount of [3,4,5,6] as const){
it(`${language} / ${rowCount} retains ordered reachable keys without nested wrapping`,()=>{
const onGuess=vi.fn();const {container}=render(<Keyboard language={language} rowCount={rowCount} letterSize={3} userSetRowCount onRowCountChange={()=>{}} disabled={false} guessedLetters={new Set()} correctLetters={new Set()} onGuess={onGuess}/>);
const rows=container.querySelectorAll('[data-testid="letter-row"], [data-testid="character-row"]');expect(rows.length).toBe(rowCount);
const buttons=[...rows].flatMap(row=>[...row.querySelectorAll('button')]);expect(buttons.length).toBeGreaterThan(0);
for(const row of rows){expect(row.className).not.toContain('flex-wrap');expect((row as HTMLElement).style.width).toMatch(/%$/);}
const letters=buttons.map(b=>b.textContent);expect(new Set(letters).size).toBe(letters.length);
if(['sv','en','sr','de','es','fr'].includes(language))expect(letters.join('')).toBe(language==='sv'?'ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ':alphabetFor(language));
fireEvent.click(buttons[0]);expect(onGuess).toHaveBeenCalledWith(letters[0]);
});}
});
