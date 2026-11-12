import {afterEach,it,expect} from 'vitest';
import {render,cleanup} from '@testing-library/react';
import {readFileSync} from 'node:fs';
import {Picture} from '@/pages/SwedishSoundPlay';
import {swedishPictureOverrides} from '@/content/swedishPictureOverrides';
import {soundPlayWords,soundPictureContrastKey} from '@/content/swedishSoundPlayWords';
import {playableSoundRounds} from '@/content/playableSoundRounds';
afterEach(cleanup);
it.each(['simbassäng','badboll','gaffel','kastrull'])('renders the reviewed concrete drawing for %s without revealing its name',word=>{
 const {container}=render(<Picture word={word}/>);const img=container.querySelector('img')!;
 expect(img.getAttribute('src')).toBe(swedishPictureOverrides[word]);expect(img.getAttribute('alt')).toBe('');expect(img.getAttribute('aria-hidden')).toBe('true');expect(container.textContent).toBe('');
 const svg=readFileSync('public'+swedishPictureOverrides[word],'utf8');expect(svg).toContain('viewBox="0 0 96 96"');expect(svg).not.toMatch(/<text|<script|<foreignObject|href=/);
});
it('keeps all300 legacy words and their compound/sound parts unchanged',()=>{
 const report=JSON.parse(readFileSync('docs/content-review/sound-play-sv-09.json','utf8'));expect(soundPlayWords).toEqual(report.sourcePairs);expect(soundPlayWords).toHaveLength(300);
});
it('does not put ambiguous animal or basket families together in any memory round',()=>{
 for(const [a,b]of [['får','lamm'],['hjort','ren'],['korg','svampkorg']])expect(soundPictureContrastKey(a)).toBe(soundPictureContrastKey(b));
 const rounds=playableSoundRounds('sv','memory');expect(rounds).toHaveLength(5309);
 for(const r of rounds){expect(new Set(r[2].map(soundPictureContrastKey)).size).toBe(3);expect(r[3]!.sequence![r[3]!.position!]).toBe(r[1]);}
});
