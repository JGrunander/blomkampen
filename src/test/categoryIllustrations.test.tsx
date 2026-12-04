import {render, cleanup} from '@testing-library/react';
import {afterEach, expect, it} from 'vitest';
import CategoryLabel from '../components/CategoryLabel';
import categories from '../content/category-index.json';
afterEach(cleanup);

it('resolves all 15 categories by stable ID in every available language', () => {
  const keys=['Mat','Saker','Djur','Natur','Skola','Hemma','Färger','Kläder','Sport','Kroppen','Känslor','Handlingar','Familj','Högtider','Yrken'];
  for(const key of keys){
    const category=categories.find(c=>c.filterKey===key)!;
    expect(category).toBeDefined();
    for(const label of Object.values(category.labels)){
      const {container,unmount}=render(<CategoryLabel categoryKey={'id:'+category.id} label={label}/>);
      expect(container.querySelector('svg')?.getAttribute('data-category-icon')).toBe(key);
      expect(container.textContent?.trim()).toBe(label.replace(/^[^\p{L}\p{N}]+/u,'').trim());
      // The bespoke three-block Saker icon was deliberately given a wider
      // inline box when the compact clue card was introduced; atlas icons
      // keep the original square box.
      expect(container.querySelector('svg')?.style.width).toBe(key === 'Saker' ? '1.35em' : '1em');
      unmount();
    }
  }
});
it('also resolves localized hint labels without changing their text', () => {
  const {container}=render(<CategoryLabel label="🍎 Mat"/>);
  expect(container.querySelector('svg')?.getAttribute('data-category-icon')).toBe('Mat');
  expect(container.textContent).toBe(' Mat');
});
it('preserves unrelated labels and icons', () => {
  const {container}=render(<CategoryLabel label="⚡ Harry Potter"/>);
  expect(container.querySelector('svg')).toBeNull();
  expect(container.textContent).toBe('⚡ Harry Potter');
});
