import {describe,it,expect} from 'vitest';
import {publishedCatalog} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';

describe('recovered grammar capacity block',()=>{
 it('contains each recovered exercise once, with distinct contexts and all clue languages',()=>{
  const entries=publishedCatalog.entries.filter(e=>e.entryId.startsWith('wordclass.capacity.'));
  expect(entries).toHaveLength(21);
  expect(new Set(publishedCatalog.entries.map(e=>e.entryId)).size).toBe(publishedCatalog.entries.length);
  for(const [language,count] of Object.entries({en:3,de:8,ja:7,fr:3})){
   expect(entries.filter(e=>e.language===language)).toHaveLength(count);
  }
  for(const e of entries){
   expect(publishedCatalog.entries.filter(other=>other.language===e.language&&other.acceptedAnswers[0]===e.acceptedAnswers[0]&&other.exercisePrompt===e.exercisePrompt)).toHaveLength(1);
   expect(e.partOfSpeech).toBe(e.language==='en'?'determiner':'adverb');
   expect(e.exercisePrompt).toContain('___');
   for(const language of Object.keys(publishedCatalog.languageVariants)){
    const clue=exerciseHint(publishedCatalog,e,language as typeof e.language)!;
    expect(clue.hint).toBeTruthy();
    expect(clue.vagueHint).toBeTruthy();
    expect(clue.hint).not.toBe(clue.vagueHint);
    expect(clue.hint.endsWith('\n'+e.exercisePrompt)).toBe(true);
   }
  }
 });
});
