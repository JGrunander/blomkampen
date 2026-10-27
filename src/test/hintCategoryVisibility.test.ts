import {describe,it,expect} from 'vitest';
import {transformHintData} from '@/utils/hintTransformer';
import type {ContentLanguage} from '@/content/validation';

describe('category on hard clues',()=>{
 for(const language of ['sv','en','sr','de','es','fr','zh-Hans','ja','ko'] as ContentLanguage[]){
  it('preserves the category and uses the indirect clue: '+language,()=>{
   const result=transformHintData('direct','🌍 Europa','TEST','hard',language,'indirect');
   expect(result.category).toBe('🌍 Europa');expect(result.hint).toBe('indirect');
   expect(transformHintData('direct','🌍 Europa','TEST','easy',language,'indirect')).toEqual({category:'🌍 Europa',hint:'direct'});
  });
 }
});
