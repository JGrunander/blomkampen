import {afterEach,it,expect} from 'vitest';
import {render,cleanup} from '@testing-library/react';
import {readFileSync} from 'node:fs';
import {Picture} from '@/pages/SwedishSoundPlay';
import {swedishPictureOverrides} from '@/content/swedishPictureOverrides';
import {soundPlayIllustration} from '@/content/soundPlayPictureBank';
import {soundPlayWordPictureIds} from '@/content/soundPlayWordPictureIds';
import {soundPlayWords,soundPictureContrastKey} from '@/content/swedishSoundPlayWords';
import {playableSoundRounds} from '@/content/playableSoundRounds';
afterEach(cleanup);
it.each(['simbassäng','badboll','gaffel','kastrull'])('renders the reviewed concrete drawing for %s without revealing its name',word=>{
 const {container}=render(<Picture word={word}/>);const img=container.querySelector('img')!;
 // These words now have a picture in the decided style (27 December 2026), which goes before the older drawing.
 const picture=soundPlayIllustration(soundPlayWordPictureIds.sv[word]);expect(picture).toBeTruthy();
 expect(img.getAttribute('src')).toBe(picture);expect(img.getAttribute('alt')).toBe('');expect(img.getAttribute('aria-hidden')).toBe('true');expect(container.textContent).toBe('');
 const svg=readFileSync('public'+swedishPictureOverrides[word],'utf8');expect(svg).toContain('viewBox="0 0 96 96"');expect(svg).not.toMatch(/<text|<script|<foreignObject|href=/);
});
it('keeps all 300 legacy words and sound parts, applying only the later reviewed lamb and forest symbols',()=>{
 const report=JSON.parse(readFileSync('docs/content-review/sound-play-sv-09.json','utf8'));
 const replacements: Record<string, readonly [string,string]> = {lamm:['🐑🌱','🐑'],skog:['🌲🌲','🌲']};
 const changed:string[]=[];
 const expected=report.sourcePairs.map((row:[string,string,...string[]])=>{
  const replacement=replacements[row[0]];if(!replacement)return row;
  expect(row[1]).toBe(replacement[0]);changed.push(row[0]);return [row[0],replacement[1],...row.slice(2)];
 });
 expect(changed.sort()).toEqual(['lamm','skog']);expect(soundPlayWords).toEqual(expected);expect(soundPlayWords).toHaveLength(300);
});
it('does not put ambiguous animal or basket families together in any memory round',()=>{
 for(const [a,b]of [['får','lamm'],['hjort','ren'],['korg','svampkorg']])expect(soundPictureContrastKey(a)).toBe(soundPictureContrastKey(b));
 const rounds=playableSoundRounds('sv','memory');expect(rounds).toHaveLength(5559);
 for(const r of rounds){expect(new Set(r[2].map(soundPictureContrastKey)).size).toBe(3);expect(r[3]!.sequence![r[3]!.position!]).toBe(r[1]);}
});
