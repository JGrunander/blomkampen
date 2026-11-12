import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { catalog } from '@/content/catalog';
import { validatePackage, type ContentLanguage } from '@/content/validation';
import ContentPanel from '@/pages/dev/ContentPanel';

vi.mock('@/pages/dev/ProgressOverview',()=>({default:()=>null}));

afterEach(()=>{cleanup();localStorage.clear();});

describe('older local content drafts',()=>{
 it('opens a nine-language draft and its editors without requiring newer language definitions',()=>{
  const languages:ContentLanguage[]=['sv','en','sr','de','es','zh-Hans','ja','ko','fr'];
  const bank={...catalog,revision:1,entries:[],clueSets:undefined,
   languageVariants:Object.fromEntries(languages.map(l=>[l,catalog.languageVariants[l]])),
   categories:catalog.categories.map(c=>({...c,labels:Object.fromEntries(languages.map(l=>[l,c.labels[l]]))}))};
  expect(validatePackage(bank).valid).toBe(true);
  const saved=JSON.stringify({baseRevision:1,bank});
  localStorage.setItem('blomkampen.content.draft.v1',saved);
  expect(()=>render(<ContentPanel/>)).not.toThrow();
  fireEvent.click(screen.getByRole('button',{name:'Nytt ord',exact:true}));
  fireEvent.click(screen.getByText('Ledtrådar på andra språk'));
  expect(screen.getByRole('dialog')).toBeTruthy();
  expect(localStorage.getItem('blomkampen.content.draft.v1')).toBe(saved);
 });
});