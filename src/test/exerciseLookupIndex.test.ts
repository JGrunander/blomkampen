import {describe,expect,it} from 'vitest';
import {equivalentEntry} from '@/content/exercises';
import type {ContentEntry,ContentLanguage,ContentPackage} from '@/content/validation';

const entry=(entryId:string,language:ContentLanguage,overrides:Partial<ContentEntry>={}):ContentEntry=>({
 entryId,
 conceptId:'concept',
 language,
 categoryIds:['all'],
 displayWord:entryId,
 acceptedAnswers:[entryId],
 hint:'Direct clue',
 vagueHint:'Indirect clue',
 difficulty:'easy',
 exerciseType:'vocabulary',
 reviewStatus:'published',
 inputAlphabetId:language,
 ...overrides,
});
const bank=(entries:ContentEntry[]):ContentPackage=>({
 schemaVersion:1,
 packageId:'exercise-lookup-test',
 status:'published',
 languageVariants:{} as ContentPackage['languageVariants'],
 categories:[],
 entries,
});

describe('indexed equivalent exercise lookup',()=>{
 it('keeps explicit translation identity and refreshes when the entry array changes',()=>{
  const source=entry('source','sv',{translationEntryIds:{en:'target'}});
  const first=entry('target','en');
  const content=bank([source,first]);
  expect(equivalentEntry(content,source,'en')).toBe(first);

  const replacement=entry('target','en',{hint:'Updated clue'});
  content.entries=[source,replacement];
  expect(equivalentEntry(content,source,'en')).toBe(replacement);
 });

 it('preserves same-concept difficulty selection and source order semantics',()=>{
  const source=entry('source','sv',{difficulty:'hard'});
  const easy=entry('easy','en',{difficulty:'easy'});
  const hard=entry('hard','en',{difficulty:'hard'});
  const content=bank([source,easy,hard]);
  expect(equivalentEntry(content,source,'en')).toBe(hard);
 });

 it('keeps the reviewed character-image fallback scoped to one matching vocabulary entry',()=>{
  const source=entry('picture','sv',{
   conceptId:'picture-concept',
   exerciseType:'character-image',
   requiredMediaId:'pop.character.hero',
  });
  const illustrated=entry('word','en',{
   conceptId:'word-concept',
   requiredMediaId:'pop.character.hero',
  });
  const content=bank([source,illustrated]);
  expect(equivalentEntry(content,source,'en')).toBe(illustrated);
 });
});
